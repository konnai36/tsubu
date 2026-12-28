// TSUBU advisor ledger. This is a community reward ledger, not a wallet balance.
// Only add verified withdrawals/redemptions with a date, unique id, amount and evidence.
// Never store a private key, seed phrase, or identity-linked wallet address here.
export const MEMBERS=[
  {
    "id": "maeda",
    "name": "前田顧問",
    "join": "2026-04",
    "confirmed": true,
    "grade": "S",
    "bonus": 60,
    "role": "事業企画・利用者視点",
    "review": "Nomoo!の利用シーンを具体化し、友人への通知、公開範囲、既存サービスの情報を提案。開発方針に直接貢献した。"
  },
  {
    "id": "wachi",
    "name": "和地顧問",
    "join": "2026-04",
    "confirmed": true,
    "grade": "A",
    "bonus": 40,
    "role": "金融・事業企画",
    "review": "競合調査、友人限定サービス、位置情報・状態表示などを提案。需要を起点とした開発への改善視点を提供。"
  },
  {
    "id": "ishibashi",
    "name": "石橋顧問",
    "join": "2025-07",
    "confirmed": false,
    "grade": "A",
    "bonus": 40,
    "role": "経営・レビュー",
    "review": "事業の前提やサービス需要を問い直し、経営の牽制役として貢献。懇親会の取りまとめも担当。"
  },
  {
    "id": "kay",
    "name": "けい顧問",
    "join": "2026-04",
    "confirmed": true,
    "grade": "A",
    "bonus": 40,
    "role": "広報・市場動向",
    "review": "AI・国際決済・エージェンティックコマースなどの業界情報を共有。専門性の高い市場情報を提供。"
  },
  {
    "id": "ohno",
    "name": "大野顧問",
    "join": "2025-07",
    "confirmed": false,
    "grade": "B",
    "bonus": 20,
    "role": "事業支援",
    "review": "子ども食堂向けサービスの補助金活用を提案し、AIによる業務自動化の利用経験を共有。"
  },
  {
    "id": "josaka",
    "name": "城坂顧問",
    "join": "2025-07",
    "confirmed": false,
    "grade": "B",
    "bonus": 20,
    "role": "組織運営",
    "review": "懇親会の開催・会場・予約調整を支援し、組織活動に貢献。"
  },
  {
    "id": "tsukihashi",
    "name": "月橋顧問",
    "join": "2025-07",
    "confirmed": false,
    "grade": "保留",
    "bonus": 0,
    "role": "顧問",
    "review": "今回の対象資料では直接の事業活動を十分に確認できなかったため、賞与評価は保留。基本報酬は月20粒で計算。"
  }
];
export const MONTHLY_RATE=20;
export const CUTOFF='2026-12';
export const PERIODS=[{id:'2026-h2',title:'2026年下期評価',label:'第2期・上半期',from:'2026-07',to:'2026-12',recorded:'2026-12-29',bonuses:{"maeda":60,"wachi":40,"ishibashi":40,"kay":40,"ohno":20,"josaka":20,"tsukihashi":0}}];
// kind: withdrawal = confirmed transfer from company to advisor, redemption = confirmed event use.
// redemption source: 'ledger' deducts unclaimed credits, 'wallet' has already been withdrawn.
// Current confirmation records do not contain any such transaction; do not infer chain balances.
export const TRANSACTIONS=[];
const monthNumber=s=>{if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(s))throw Error('Invalid month');const [y,m]=s.split('-').map(Number);return y*12+m-1;};
export function monthList(join,to,from=join){
 const start=Math.max(monthNumber(join),monthNumber(from)),end=monthNumber(to);
 return Array.from({length:Math.max(0,end-start+1)},(_,i)=>{const n=start+i;return Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0');});
}
export function bonusFor(id,period){return PERIODS.find(p=>p.id===period)?.bonuses[id]??0;}
export function periodTotal(period){return MEMBERS.reduce((a,m)=>({base:a.base+monthList(m.join,period.to,period.from).length*MONTHLY_RATE,bonus:a.bonus+bonusFor(m.id,period.id)}),{base:0,bonus:0});}
export function calculate(member){
 const months=monthList(member.join,CUTOFF).length;
 const base=MONTHLY_RATE*months;
 const bonus=PERIODS.filter(p=>p.to<=CUTOFF).reduce((a,p)=>a+bonusFor(member.id,p.id),0);
 const tx=TRANSACTIONS.filter(t=>t.member===member.id&&t.date.slice(0,7)<=CUTOFF);
 const withdrawn=tx.filter(t=>t.kind==='withdrawal').reduce((s,t)=>s+t.amount,0);
 const spent=tx.filter(t=>t.kind==='redemption').reduce((s,t)=>s+t.amount,0);
 const direct=tx.filter(t=>t.kind==='redemption'&&t.source==='ledger').reduce((s,t)=>s+t.amount,0);
 const earned=base+bonus;
 const pending=earned-withdrawn-direct;
 return {months,base,bonus,earned,withdrawn,spent,pending};
}
