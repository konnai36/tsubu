import assert from 'node:assert/strict';
import { test } from 'node:test';
import ganache from 'ganache';
import { build } from '../scripts/build.mjs';
build();
const { deploymentTransaction, sendDeployment, checkDeployment, validateAddress } = await import('../docs/wallet.js');
test('browser deployment flow: only Sepolia, user-selected treasury, on-chain receipt verification', async (t) => {
  const mainnet = async ({ method }) => { if (method === 'eth_chainId') return '0x1'; throw Error('unexpected request'); };
  await assert.rejects(deploymentTransaction(mainnet, '0x0000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000001'), /Sepolia/);
  assert.throws(() => validateAddress('0x' + '0'.repeat(40)));
  // A LOCAL chain using Sepolia chain ID for integration testing only.
  const chain = ganache.provider({ chain: { chainId: 11155111 }, wallet: { deterministic: true }, logging: { quiet: true } });
  t.after(async () => chain.disconnect());
  const request = (args) => chain.request(args);
  const [signer, treasury, wrong] = await request({ method: 'eth_accounts' });
  const hash = await sendDeployment(request, signer, treasury);
  const report = await checkDeployment(request, hash, treasury);
  assert.equal(report.status, 'confirmed');
  assert.equal(report.balance, '100000000');
  assert.match(report.address, /^0x[0-9a-fA-F]{40}$/);
  await assert.rejects(checkDeployment(request, hash, wrong), /一致/);
});
