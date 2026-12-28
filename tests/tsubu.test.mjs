import assert from 'node:assert/strict';
import { test } from 'node:test';
import ganache from 'ganache';
import { BrowserProvider, ContractFactory, parseUnits, ZeroAddress } from 'ethers';
import { build } from '../scripts/build.mjs';

test('TSUBU: supply, monthly gift, allowance, insufficient balance and no mint authority', async (t) => {
  const backend = ganache.provider({
    wallet: { deterministic: true, totalAccounts: 4 },
    chain: { chainId: 31337 },
    logging: { quiet: true },
  });
  t.after(async () => backend.disconnect());
  const provider = new BrowserProvider(backend);
  provider.pollingInterval = 100;
  const deployer = await provider.getSigner(0);
  const treasury = await provider.getSigner(1);
  const adviser = await provider.getSigner(2);
  const recipient = await provider.getSigner(3);
  const artifact = build();
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, deployer);
  await assert.rejects(factory.deploy(ZeroAddress));
  const token = await factory.deploy(await treasury.getAddress());
  await token.waitForDeployment();
  const amount = parseUnits('20', 18);
  const supply = parseUnits('100000000', 18);
  await t.test('name, symbol, decimal precision and fixed initial supply', async () => {
    assert.equal(await token.name(), 'TSUBU');
    assert.equal(await token.symbol(), 'TSUBU');
    assert.equal(await token.decimals(), 18n);
    assert.equal(await token.totalSupply(), supply);
    assert.equal(await token.balanceOf(await treasury.getAddress()), supply);
    assert.equal(await token.balanceOf(await deployer.getAddress()), 0n);
  });
  await t.test('transfer 20 TSUBU to adviser', async () => {
    await (await token.connect(treasury).transfer(await adviser.getAddress(), amount)).wait();
    assert.equal(await token.balanceOf(await adviser.getAddress()), amount);
    assert.equal(await token.balanceOf(await treasury.getAddress()), supply - amount);
    assert.equal(await token.totalSupply(), supply);
  });
  await t.test('adviser may transfer through ERC-20 allowance', async () => {
    await (await token.connect(adviser).approve(await recipient.getAddress(), parseUnits('5', 18))).wait();
    await (await token.connect(recipient).transferFrom(await adviser.getAddress(), await recipient.getAddress(), parseUnits('5', 18))).wait();
    assert.equal(await token.balanceOf(await adviser.getAddress()), parseUnits('15', 18));
    assert.equal(await token.balanceOf(await recipient.getAddress()), parseUnits('5', 18));
    assert.equal(await token.allowance(await adviser.getAddress(), await recipient.getAddress()), 0n);
  });
  await t.test('refuse overspend and no public mint/admin method', async () => {
    await assert.rejects(token.connect(adviser).transfer(await recipient.getAddress(), parseUnits('21', 18)));
    for (const name of ['mint', 'owner', 'burn', 'pause', 'upgradeTo']) {
      assert.equal(token.interface.hasFunction(name), false);
    }
    assert.equal(await token.totalSupply(), supply);
  });
});
