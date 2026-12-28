import {MEMBERS, PERIODS, MONTHLY_RATE, CUTOFF, TRANSACTIONS, monthList, calculate, bonusFor, periodTotal} from './advisor-data.js';
import {CONTRACT, getBalance, isAddress} from './chain.js';
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString('ja-JP');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=s=>s.replace('-','年')+'月';
const memberLink=m=>'./advisors.html?id='+encodeURIComponent(m.id);
const grade=m=>'<span class="grade '+esc(m.grade)+'">'+esc(m.grade)+'</span>';
const metric=(title,num,detail)=>'<article class="metric"><h2>'+esc(title)+'</h2><div class="amount"><span>'+esc(num)+'</span><span class="unit">TSUBU</span></div><p>'+esc(detail)+'</p></article>';
const note=m=>m.confirmed?'':'<span class="note-inline">（暫定）</span>';
const sum=(rows,key)=>rows.reduce((s,r)=>s+r[key],0);
const current=PERIODS.find(p=>p.id==='2026-h2');
if($('period-list')){
 $('period-list').innerHTML=PERIODS.map(p=>{const total=periodTotal(p);return '<a class="panel period-card" href="./review-'+esc(p.id)+'.html"><p class="eyebrow">'+esc(p.label)+'</p><h2>'+esc(p.title)+'</h2><p class="muted">'+esc(p.from)+' 〜 '+esc(p.to)+'</p><div class="amount">'+fmt(total.bonus)+' <span class="unit">TSUBU 賞与</span></div><span class="arrow-link">査定結果を見る ↗</span></a>';}).join('');
}
if($('review-rows')){
 const entries=MEMBERS.map(m=>{const base=monthList(m.join,current.to,current.from).length*MONTHLY_RATE;const bonus=bonusFor(m.id,current.id);return {m,base,bonus,total:base+bonus};});
 $('review-metrics').innerHTML=metric('半期基本報酬',fmt(sum(entries,'base')),MEMBERS.length+'名 × 月20粒')+metric('半期賞与',fmt(sum(entries,'bonus')),'今回の査定額')+metric('半期合計',fmt(sum(entries,'total')),'過去の未受取分は台帳へ');
 $('review-rows').innerHTML=entries.map(({m,base,bonus,total})=>'<tr><td><a class="arrow-link" href="'+memberLink(m)+'">'+esc(m.name)+'</a></td><td>'+grade(m)+'</td><td class="right">'+fmt(base)+'</td><td class="right">'+fmt(bonus)+'</td><td class="right reward">'+fmt(total)+'</td></tr>').join('')+'<tr><th colspan="2">合計</th><th class="right">'+fmt(sum(entries,'base'))+'</th><th class="right">'+fmt(sum(entries,'bonus'))+'</th><th class="right reward">'+fmt(sum(entries,'total'))+'</th></tr>';
 $('review-cards').innerHTML=MEMBERS.map(m=>'<article class="panel"><div class="person-name"><h3>'+esc(m.name)+'</h3>'+grade(m)+'</div><p class="role">'+esc(m.role)+'</p><p>'+esc(m.review)+'</p><p class="reward">賞与 '+fmt(bonusFor(m.id,current.id))+' 粒</p><a class="arrow-link" href="'+memberLink(m)+'">顧問台帳へ ↗</a></article>').join('');
}
if($('ledger-list')){
 const id=new URLSearchParams(location.search).get('id');
 const member=MEMBERS.find(m=>m.id===id);
 const entries=MEMBERS.map(m=>({m,...calculate(m)}));
 const provisional=MEMBERS.some(m=>!m.confirmed);
 if(!member){
  $('ledger-list').innerHTML='<section class="metrics ledger-metrics">'+metric('累計計算額',fmt(sum(entries,'earned')),provisional?'就任月の一部は暫定':'2026年12月分まで')+metric('受取記録済',fmt(sum(entries,'withdrawn')),'確認済みの台帳記録のみ')+metric('利用記録済',fmt(sum(entries,'spent')),'確認済みの台帳記録のみ')+'</section><section class="panel activity-panel ledger-table"><div class="ledger-header"><h2>顧問一覧</h2><p class="muted small">就任月から月20粒を計算。12月分まで含む。氏名を選ぶと明細を表示します。</p></div><div class="table-scroll"><table><thead><tr><th>顧問</th><th>就任月</th><th class="right">月数</th><th class="right">累計基本</th><th class="right">賞与</th><th class="right">未受取試算</th><th class="right">受取記録</th><th class="right">利用記録</th></tr></thead><tbody>'+entries.map(({m,months,base,bonus,pending,withdrawn,spent})=>'<tr><td><a class="arrow-link" href="'+memberLink(m)+'">'+esc(m.name)+'</a></td><td>'+dateLabel(m.join)+note(m)+'</td><td class="right">'+months+'</td><td class="right">'+fmt(base)+'</td><td class="right">'+fmt(bonus)+'</td><td class="right reward">'+fmt(pending)+'</td><td class="right">'+fmt(withdrawn)+'</td><td class="right">'+fmt(spent)+'</td></tr>').join('')+'<tr><th colspan="2">合計</th><th class="right">'+fmt(sum(entries,'months'))+'</th><th class="right">'+fmt(sum(entries,'base'))+'</th><th class="right">'+fmt(sum(entries,'bonus'))+'</th><th class="right reward">'+fmt(sum(entries,'pending'))+'</th><th class="right">'+fmt(sum(entries,'withdrawn'))+'</th><th class="right">'+fmt(sum(entries,'spent'))+'</th></tr></tbody></table></div></section>'+(provisional?'<p class="note-inline">既存顧問の就任月は確認待ちのため、2025年7月として仮計算しています。過去台帳との重複は計上せず、精算前に照合します。</p>':'')+'<p class="small muted">表示基準日：2026年12月29日。基本報酬・賞与の計算額は実際に送金された残高ではありません。受取・利用記録がないことは未実施の証明ではありません。</p>';
 }else{
  $('ledger-list').hidden=true;
  const detail=$('ledger-detail');detail.hidden=false;
  const a=calculate(member);
  const prefix='<a class="arrow-link" href="./advisors.html">← 顧問一覧</a><div class="subnav">'+MEMBERS.map(m=>'<a '+(m.id===id?'aria-current="page" ':'')+'href="'+memberLink(m)+'">'+esc(m.name)+'</a>').join('')+'</div>';
  const credits=monthList(member.join,CUTOFF).map(month=>({date:month,type:'月例基本報酬',amount:MONTHLY_RATE,status:member.confirmed?'台帳計算':'就任月暫定'}));
  const bonuses=PERIODS.flatMap(p=>{const amount=bonusFor(id,p.id);return amount?[{date:p.recorded,type:p.title+'・賞与',amount,status:'評価決定'}]:[];});
  const actual=TRANSACTIONS.filter(t=>t.member===id).map(t=>({...t,type:t.kind==='withdrawal'?'ウォレット受取':'懇親会利用',status:'確認済',amount:-t.amount}));
  const rows=[...credits,...bonuses,...actual].sort((a,b)=>b.date.localeCompare(a.date));
  detail.innerHTML=prefix+'<div class="section-heading"><h2>'+esc(member.name)+'</h2><span>就任 '+dateLabel(member.join)+note(member)+'</span></div><section class="metrics ledger-metrics">'+metric('累計付与計算額',fmt(a.earned),'基本 '+fmt(a.base)+' + 賞与 '+fmt(a.bonus))+metric('未受取試算',fmt(a.pending),'確認済み受取・台帳直接利用を控除')+metric('受取記録済',fmt(a.withdrawn),'実送金の確認記録のみ')+'</section><section class="panel advisor-entry"><h3>懇親会利用・保有残高</h3><div class="balance">'+fmt(a.spent)+' <span class="unit">TSUBU 利用記録済</span></div><p class="muted small">受取・利用の記録がない場合は0件と表示します。実際の保有残高は以下のウォレット照会で確認してください。</p></section><section class="panel activity-panel ledger-table"><div class="ledger-header"><h2>付与・受取・利用明細</h2><p class="small muted">月次報酬はオンチェーン取引ではなく台帳上の計算記録です。</p></div><div class="table-scroll"><table><thead><tr><th>対象月・日</th><th>種類</th><th class="right">粒</th><th>状態・証跡</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.date)+'</td><td>'+esc(r.type)+'</td><td class="right '+(r.amount>0?'reward':'')+'">'+(r.amount>0?'+':'')+fmt(r.amount)+'</td><td>'+esc(r.status)+(r.tx&&/^0x[0-9a-f]{64}$/i.test(r.tx)?' <a class="arrow-link" href="https://sepolia.etherscan.io/tx/'+r.tx+'" target="_blank" rel="noopener noreferrer">取引 ↗</a>':'')+'</td></tr>').join('')+'</tbody></table></div></section><section class="panel wallet-lookup"><h3>実際のウォレット保有量と送金履歴</h3><p class="muted">公開アドレスを入力して照会してください。アドレスは台帳に保存・公開しません。</p><div class="balance" id="member-wallet-balance">未照会</div><form id="member-wallet-form"><label for="member-address">公開ウォレットアドレス</label><div class="input-row"><input id="member-address" required maxlength="42" autocomplete="off" spellcheck="false" placeholder="0x…"><button type="submit" class="button primary">照会</button></div></form><button type="button" id="member-connect" class="button outline">ウォレットと接続</button><p class="small muted" id="member-wallet-status" role="status">読み取り専用。署名不要。</p><a id="member-chain-history" class="arrow-link" hidden target="_blank" rel="noopener noreferrer">EtherscanでこのアドレスのTSUBU取引を確認 ↗</a></section>';
  let request=0;
  async function lookup(address){
   const seq=++request;const status=$('member-wallet-status'),out=$('member-wallet-balance'),link=$('member-chain-history');
   link.hidden=true;out.textContent='未照会';
   if(!isAddress(address)){status.textContent='0xから始まる42文字の公開アドレスを入力してください。';return;}
   link.href='https://sepolia.etherscan.io/token/'+CONTRACT+'?a='+address;link.hidden=false;
   status.textContent='Sepoliaで照会中…';
   try{const b=await getBalance(address);if(seq!==request)return;out.textContent=b+' TSUBU';status.textContent='オンチェーン残高確認済み（入力アドレス）。';}
   catch{if(seq!==request)return;status.textContent='RPC照会できませんでした。Etherscanの取引履歴をご利用ください。';}
  }
  $('member-wallet-form').addEventListener('submit',e=>{e.preventDefault();void lookup($('member-address').value.trim());});
  $('member-address').addEventListener('input',()=>{request++;$('member-wallet-balance').textContent='未照会';$('member-chain-history').hidden=true;$('member-wallet-status').textContent='照会ボタンを押してください。';});
  $('member-connect').addEventListener('click',async()=>{
   if(!window.ethereum?.request){$('member-wallet-status').textContent='ウォレットが見つかりません。公開アドレスを入力してください。';return;}
   try{const accounts=await window.ethereum.request({method:'eth_requestAccounts'});if(!isAddress(accounts?.[0]))throw Error();$('member-address').value=accounts[0];await lookup(accounts[0]);}
   catch{$('member-wallet-status').textContent='ウォレットを取得できませんでした。';}
  });
 }
}
