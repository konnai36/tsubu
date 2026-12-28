export const CONTRACT = '0x658949C36dc46db2be0b25404ce98dF265bAEe57';
export const DEPLOY_BLOCK = 12429974;
export const CHAIN_ID = 11155111;
export const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
export const ENDPOINTS = [
  'https://ethereum-sepolia-rpc.publicnode.com',
  'https://rpc.sepolia.org',
  'https://sepolia.drpc.org',
];
export function isAddress(value) { return /^0x[0-9a-f]{40}$/i.test(value); }
export function formatUnits(value) {
  const amount = BigInt(value);
  if (amount < 0n) throw Error('Invalid amount');
  const int = (amount / 10n**18n).toLocaleString('en-US');
  const fraction = (amount % 10n**18n).toString().padStart(18, '0').replace(/0+$/, '');
  return fraction ? int + '.' + fraction : int;
}
export function balanceData(address) {
  if (!isAddress(address)) throw Error('Invalid address');
  return '0x70a08231' + address.slice(2).toLowerCase().padStart(64, '0');
}
export function parseWord(value) {
  if (typeof value !== 'string' || !/^0x[0-9a-f]{64}$/i.test(value)) throw Error('Invalid ABI response');
  return BigInt(value);
}
export function decodeTransfer(log) {
  if (log.address.toLowerCase() !== CONTRACT.toLowerCase() || log.topics[0].toLowerCase() !== TRANSFER_TOPIC || log.topics.length !== 3 || !/^0x[0-9a-f]{64}$/i.test(log.transactionHash) || log.removed || !log.topics.slice(1).every(t=>/^0x0{24}[0-9a-f]{40}$/i.test(t))) throw Error('Invalid log');
  return {
    from: '0x' + log.topics[1].slice(-40),
    to: '0x' + log.topics[2].slice(-40),
    amount: formatUnits(parseWord(log.data)),
    tx: log.transactionHash,
    block: Number(BigInt(log.blockNumber)),
    index: Number(BigInt(log.logIndex)),
  };
}
export async function callRPC(endpoint, method, params=[], fetcher=fetch) {
  const response = await fetcher(endpoint, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(7000)});
  if (!response.ok) throw Error('RPC HTTP '+response.status);
  const json = await response.json();
  if (json.error || !('result' in json)) throw Error('RPC response unavailable');
  return json.result;
}
export async function withSepolia(operation, fetcher=fetch) {
  for (const endpoint of ENDPOINTS) {
    try {
      const rpc=(method,params)=>callRPC(endpoint,method,params,fetcher);
      if (Number(BigInt(await rpc('eth_chainId'))) !== CHAIN_ID) continue;
      return await operation(rpc);
    } catch { /* try the next public endpoint */ }
  }
  throw Error('Sepolia RPC unavailable');
}
export async function getSupply(fetcher=fetch) {
  return withSepolia(async rpc=>{
    const block=Number(BigInt(await rpc('eth_blockNumber')));
    if (!Number.isSafeInteger(block) || block<DEPLOY_BLOCK) throw Error('RPC behind deployment');
    const value=parseWord(await rpc('eth_call',[{to:CONTRACT,data:'0x18160ddd'},'0x'+block.toString(16)]));
    return {supply:formatUnits(value),block};
  },fetcher);
}
export async function getBalance(address, fetcher=fetch) {
  const data=balanceData(address);
  return withSepolia(async rpc=>formatUnits(parseWord(await rpc('eth_call',[{to:CONTRACT,data},'latest']))),fetcher);
}
export async function getTransfers(block, fetcher=fetch) {
  const from=Math.max(DEPLOY_BLOCK,block-999);
  return withSepolia(async rpc=>{
    const raw=await rpc('eth_getLogs',[{address:CONTRACT,topics:[TRANSFER_TOPIC],fromBlock:'0x'+from.toString(16),toBlock:'0x'+block.toString(16)}]);
    if (!Array.isArray(raw)) throw Error('Invalid logs');
    const rows=raw.map(decodeTransfer).sort((a,b)=>b.block-a.block||b.index-a.index).slice(0,10);
    return {rows,from,block};
  },fetcher);
}
