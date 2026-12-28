import fs from 'node:fs';
import path from 'node:path';
import ganache from 'ganache';
import { BrowserProvider, ContractFactory, Contract, formatUnits } from 'ethers';
import { build, ROOT } from './build.mjs';

// Deterministic publicly known development accounts. NEVER use these for public networks.
const state = path.join(ROOT, '.tsubu-local');
fs.mkdirSync(state, { recursive: true });
const backend = ganache.provider({
  wallet: { deterministic: true, totalAccounts: 3 },
  chain: { chainId: 31337 },
  database: { dbPath: path.join(state, 'chain') },
  logging: { quiet: true },
});
try {
  const provider = new BrowserProvider(backend);
  provider.pollingInterval = 100;
  const signer = await provider.getSigner(0);
  const treasury = await signer.getAddress();
  const artifact = build();
  const receiptPath = path.join(state, 'issuance.json');
  if (fs.existsSync(receiptPath)) {
    const existing = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
    if (await provider.getCode(existing.contractAddress) === '0x') throw Error('Saved deployment not found in local chain. Inspect .tsubu-local rather than reissuing.');
    const token = new Contract(existing.contractAddress, artifact.abi, provider);
    console.log(JSON.stringify({ ...existing, status: 'already-issued', totalSupply: formatUnits(await token.totalSupply(), 18) }, null, 2));
  } else {
    const token = await new ContractFactory(artifact.abi, artifact.bytecode, signer).deploy(treasury);
    const tx = token.deploymentTransaction();
    const receipt = await tx.wait();
    const record = {
      network: 'local-ganache', localOnly: true, chainId: '31337',
      contractAddress: await token.getAddress(), treasury, transactionHash: tx.hash,
      blockNumber: receipt.blockNumber, status: receipt.status === 1 ? 'issued' : 'failed',
      totalSupply: formatUnits(await token.totalSupply(), 18),
      treasuryBalance: formatUnits(await token.balanceOf(treasury), 18),
      compiler: artifact.compiler,
    };
    fs.writeFileSync(receiptPath, JSON.stringify(record, null, 2) + '\n');
    console.log(JSON.stringify(record, null, 2));
  }
} finally {
  await backend.disconnect();
}
