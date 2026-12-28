import { CONTRACT, isAddress, getSupply, getBalance, getTransfers } from './chain.js';
const $=id=>document.getElementById(id);
const zero='0x'+'0'.repeat(40);
const formatBlock=n=>n.toLocaleString('en-US');
const time=()=>new Date().toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',second:'2-digit'})+' JST';
const short=a=>a.slice(0,6)+'…'+a.slice(-4);
let refreshing=false, walletRequest=0, selectedWallet=null;
function status(label,live=false) {
  const el=$('live-status'); el.className='status '+(live?'live':'snapshot');
  const dot=document.createElement('span');dot.className='dot';el.replaceChildren(dot,document.createTextNode(' '+label));
}
function emptyRows(message) {
  const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=5;td.className='empty';td.textContent=message;tr.append(td);$('transfer-rows').replaceChildren(tr);
}
function addressLink(address) {
  if(address.toLowerCase()===zero) return document.createTextNode('発行');
  const a=document.createElement('a');a.href='https://sepolia.etherscan.io/address/'+address;a.target='_blank';a.rel='noopener noreferrer';a.textContent=short(address);a.title=address;return a;
}
function showTransfers(rows) {
  if(!rows.length){emptyRows('対象ブロックに送金はありません。全履歴はEtherscanでご確認ください。');return;}
  const trs=rows.map(row=>{
    const tr=document.createElement('tr');
    const a=document.createElement('a');a.href='https://sepolia.etherscan.io/tx/'+row.tx;a.target='_blank';a.rel='noopener noreferrer';a.className='arrow-link';a.textContent=short(row.tx)+' ↗';
    for(const [content,cls] of [[row.from===zero?'発行':'送金',''],[addressLink(row.from),''],[addressLink(row.to),''],[row.amount+' TSUBU','right'],[a,'']]){
      const td=document.createElement('td');td.className=cls;td.append(content);tr.append(td);
    }return tr;
  });$('transfer-rows').replaceChildren(...trs);
}
async function refresh() {
  if(refreshing)return;refreshing=true;$('refresh').disabled=true;
  try{
    const result=await getSupply();
    $('supply').textContent=result.supply;status('オンチェーン確認済み',true);
    $('supply-detail').textContent='Block '+formatBlock(result.block)+' / '+time();
    try{
      const records=await getTransfers(result.block);
      showTransfers(records.rows);
      $('activity-status').textContent='Block '+formatBlock(records.from)+'–'+formatBlock(records.block)+'（最大10件）';
    }catch{
      emptyRows('最新の送金履歴を取得できませんでした。Etherscanをご利用ください。');
      $('activity-status').textContent='履歴取得不可';
    }
  }catch{
    $('supply').textContent='100,000,000';status('発行時の記録');
    $('supply-detail').textContent='RPC接続不可・発行記録を表示';
    $('activity-status').textContent='RPC接続不可';
    emptyRows('現在ブロックチェーンに接続できません。下の初回発行記録を確認できます。');
  }finally{
    $('refresh').disabled=false;refreshing=false;
  }
  if(selectedWallet) void lookup(selectedWallet,false);
}
async function lookup(address,interactive=true) {
  if(!isAddress(address)){
    selectedWallet=null;walletRequest++;$('balance').textContent='—';$('wallet-status').textContent='0xから始まる42文字の公開ウォレットアドレスを入力してください。';return;
  }
  selectedWallet=address;const request=++walletRequest;
  if(interactive){$('balance').textContent='…';$('wallet-status').textContent='Sepoliaで残高を照会しています…';}
  try{
    const balance=await getBalance(address);
    if(request!==walletRequest)return;
    $('balance').textContent=balance;$('wallet-status').textContent='Sepolia 残高確認済み / '+time();
  }catch{
    if(request!==walletRequest)return;
    $('balance').textContent='—';$('wallet-status').textContent='残高を取得できませんでした。時間をおいて再試行してください。';
  }
}
$('balance-form').addEventListener('submit',e=>{e.preventDefault();void lookup($('wallet-address').value.trim());});
$('wallet-address').addEventListener('input',()=>{selectedWallet=null;walletRequest++;$('balance').textContent='—';$('wallet-status').textContent='照会を押して残高を確認してください。';});
$('connect').addEventListener('click',async()=>{
  if(!window.ethereum?.request){$('wallet-status').textContent='MetaMaskが見つかりません。公開アドレスを入力して照会してください。';return;}
  $('connect').disabled=true;
  try{
    const accounts=await window.ethereum.request({method:'eth_requestAccounts'});
    const address=accounts?.[0];
    if(!isAddress(address))throw Error('No account');
    $('wallet-address').value=address;await lookup(address);
  }catch{$('wallet-status').textContent='ウォレットに接続できませんでした。公開アドレスでの照会も可能です。';}
  finally{$('connect').disabled=false;}
});
$('copy-address').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(CONTRACT);$('copy-address').textContent='コピー済み';}
  catch{const r=document.createRange();r.selectNodeContents($('contract-address'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);$('copy-address').textContent='選択済み・手動コピー';}
  setTimeout(()=>$('copy-address').textContent='コピー',2500);
});
$('refresh').addEventListener('click',()=>void refresh());
void refresh();
setInterval(()=>{if(!document.hidden)void refresh();},45000);
