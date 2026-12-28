import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTRACT, DEPLOY_BLOCK, TRANSFER_TOPIC, formatUnits, parseWord, balanceData, decodeTransfer, getSupply, getBalance, getTransfers } from '../docs/chain.js';
const addr='0x'+'a'.repeat(40);
const word=n=>'0x'+BigInt(n).toString(16).padStart(64,'0');
const token=10n**18n;
const log={address:CONTRACT,topics:[TRANSFER_TOPIC,word(0),word(BigInt(addr))],data:word(20n*token),transactionHash:'0x'+'b'.repeat(64),blockNumber:'0x'+DEPLOY_BLOCK.toString(16),logIndex:'0x0'};
function mock(response){return async (_url,init)=>({ok:true,json:async()=>({result:response(JSON.parse(init.body))})});}
test('precision-safe balances and ABI encoding',()=>{
  assert.equal(formatUnits(100000000n*token),'100,000,000');
  assert.equal(formatUnits(1n),'0.000000000000000001');
  assert.equal(formatUnits(20n*token),'20');
  assert.equal(balanceData(addr),'0x70a08231'+'0'.repeat(24)+'a'.repeat(40));
  assert.throws(()=>balanceData('bad'));assert.throws(()=>parseWord('0x'));
  assert.equal(decodeTransfer(log).amount,'20');
});
test('chain ID, supply, balance and bounded transfer query',async()=>{
  const fetcher=mock(({method,params})=>{
    if(method==='eth_chainId')return '0xaa36a7';
    if(method==='eth_blockNumber')return '0x'+(DEPLOY_BLOCK+30).toString(16);
    if(method==='eth_call'){assert.equal(params[0].to,CONTRACT);return word((params[0].data==='0x18160ddd'?100000000n:20n)*token);}
    if(method==='eth_getLogs'){assert.equal(params[0].fromBlock,'0x'+DEPLOY_BLOCK.toString(16));return [log];}
    throw Error('unexpected method');
  });
  const supply=await getSupply(fetcher);assert.equal(supply.supply,'100,000,000');
  assert.equal(await getBalance(addr,fetcher),'20');
  assert.equal((await getTransfers(supply.block,fetcher)).rows[0].to,addr);
  await assert.rejects(getSupply(mock(()=> '0x1')),/unavailable/);
});
