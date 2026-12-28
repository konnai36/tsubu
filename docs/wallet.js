import { bytecode } from './tsubu-bytecode.js';

export const SEPOLIA = '0xaa36a7';
export const SUPPLY = 100000000n * 10n ** 18n;
export function validateAddress(value) {
  const address = String(value || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(address) || /^0x0{40}$/i.test(address)) throw Error('有効な0xで始まるウォレットアドレスを入力してください。');
  return address;
}
function addressWord(value) { return validateAddress(value).slice(2).toLowerCase().padStart(64, '0'); }
async function requireSepolia(request) {
  if (BigInt(await request({ method: 'eth_chainId' })) !== BigInt(SEPOLIA)) throw Error('Sepoliaテストネットに切り替えてください。本番には送信しません。');
}
export async function deploymentTransaction(request, from, treasury) {
  await requireSepolia(request);
  const sender = validateAddress(from);
  const accounts = await request({ method: 'eth_accounts' });
  if (!accounts.some((a) => a.toLowerCase() === sender.toLowerCase())) throw Error('接続中のウォレットが変更されています。再接続してください。');
  return {
    from: sender,
    data: bytecode + addressWord(treasury),
    value: '0x0',
  };
}
export async function sendDeployment(request, from, treasury) {
  const tx = await deploymentTransaction(request, from, treasury);
  // Estimate with the selected wallet before asking the user to sign. No private key is handled here.
  const estimate = BigInt(await request({ method: 'eth_estimateGas', params: [tx] }));
  tx.gas = '0x' + ((estimate * 120n + 99n) / 100n).toString(16);
  await requireSepolia(request);
  return request({ method: 'eth_sendTransaction', params: [tx] });
}
export async function checkDeployment(request, hash, treasury) {
  await requireSepolia(request);
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) throw Error('トランザクションハッシュが不正です。');
  const receipt = await request({ method: 'eth_getTransactionReceipt', params: [hash] });
  if (!receipt) return { status: 'pending' };
  if (BigInt(receipt.status) !== 1n || !receipt.contractAddress) return { status: 'failed' };
  const address = validateAddress(receipt.contractAddress);
  const transaction = await request({ method: 'eth_getTransactionByHash', params: [hash] });
  if (!transaction || transaction.to !== null || transaction.input.toLowerCase() !== (bytecode + addressWord(treasury)).toLowerCase()) {
    throw Error('TSUBUの予定された発行トランザクションと一致しません。');
  }
  const code = await request({ method: 'eth_getCode', params: [address, 'latest'] });
  if (!code || code === '0x') throw Error('発行コントラクトが見つかりません。');
  const block = receipt.blockNumber;
  const totalSupply = BigInt(await request({ method: 'eth_call', params: [{ to: address, data: '0x18160ddd' }, block] }));
  const balance = BigInt(await request({ method: 'eth_call', params: [{ to: address, data: '0x70a08231' + addressWord(treasury) }, block] }));
  if (totalSupply !== SUPPLY || balance !== SUPPLY) throw Error('発行量または初回配布先残高が仕様と一致しません。');
  return { status: 'confirmed', address, balance: '100000000', block: BigInt(block).toString(), hash };
}
