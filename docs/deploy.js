import { SEPOLIA, validateAddress, sendDeployment, checkDeployment } from './wallet.js';
const $ = (id) => document.getElementById(id);
const provider = window.ethereum;
const request = (args) => {
  if (!provider) throw Error('Ethereum対応のブラウザウォレットが見つかりません。MetaMask等が有効なブラウザで開いてください。');
  return provider.request(args);
};
let account = null, chain = null, busy = false, verified = null, submitted = false;
function update() {
  $('wallet').textContent = account || '未接続';
  $('network').textContent = chain === SEPOLIA ? 'Sepolia（テストネット）' : chain ? '別ネットワーク（発行不可）' : 'ネットワーク未確認';
  $('switch').disabled = !account || chain === SEPOLIA || busy;
  $('deploy').disabled = !account || chain !== SEPOLIA || busy || submitted;
  $('connect').disabled = busy;
  $('check').disabled = busy;
  $('watch').disabled = !verified || chain !== SEPOLIA || busy;
}
function show(error) { $('status').textContent = error?.message || String(error); }
async function refresh(requestAccounts = false) {
  const accounts = await request({ method: requestAccounts ? 'eth_requestAccounts' : 'eth_accounts' });
  account = accounts[0] || null;
  chain = (await request({ method: 'eth_chainId' })).toLowerCase();
  if (account && !$('treasury').value) $('treasury').value = account;
  update();
}
async function run(fn) {
  if (busy) return;
  busy = true; update();
  try { await fn(); } catch (error) { show(error); } finally { busy = false; update(); }
}
function saved() {
  try { return JSON.parse(localStorage.getItem('tsubu-sepolia-last') || 'null'); } catch { return null; }
}
function persist(data) { try { localStorage.setItem('tsubu-sepolia-last', JSON.stringify(data)); } catch { /* receipt still visible */ } }
const last = saved();
if (last?.hash && last?.treasury) {
  $('hash').value = last.hash;
  $('treasury').value = last.treasury;
  submitted = true;
  $('result').textContent = '以前の送信記録があります。まず結果を確認してください。';
}
$('connect').addEventListener('click', () => run(async () => { await refresh(true); $('status').textContent = ''; }));
$('switch').addEventListener('click', () => run(async () => {
  await request({ method: 'wallet_switchEthereumChain', params: [{ chainId: SEPOLIA }] });
  await refresh();
}));
$('deploy').addEventListener('click', () => run(async () => {
  if (submitted) throw Error('重複発行防止のため、既存の送信結果を先に確認してください。');
  const treasury = validateAddress($('treasury').value);
  if (!window.confirm('Sepoliaで1億TSUBUを以下のアドレスに発行します。\n' + treasury + '\n\n本番Ethereumではありません。続行しますか？')) return;
  $('status').textContent = 'ウォレットで内容を確認し、署名してください。';
  const hash = await sendDeployment(request, account, treasury);
  submitted = true;
  $('hash').value = hash;
  persist({ hash, treasury });
  $('status').textContent = '送信しました。トランザクション: ' + hash + '\n結果を確認してください。';
}));
$('check').addEventListener('click', () => run(async () => {
  const hash = $('hash').value.trim(), treasury = validateAddress($('treasury').value);
  const r = await checkDeployment(request, hash, treasury);
  const result = $('result');
  verified = null;
  $('explorer').replaceChildren();
  if (r.status === 'pending') { result.textContent = '承認待ちです。後でもう一度確認してください。'; return; }
  if (r.status === 'failed') {
    result.textContent = 'トランザクションは失敗しました。既存トランザクションは発行されていません。';
    if (saved()?.hash?.toLowerCase() === hash.toLowerCase()) { try { localStorage.removeItem('tsubu-sepolia-last'); } catch {} submitted = false; }
    return;
  }
  verified = r;
  submitted = true;
  persist({ hash, treasury });
  result.textContent = '発行確認：100,000,000 TSUBU\nコントラクト：' + r.address + '\nブロック：' + r.block;
  const a = document.createElement('a'); a.href = 'https://sepolia.etherscan.io/tx/' + r.hash; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'トランザクションを確認（Sepolia Etherscan）';
  $('explorer').append(a);
}));
$('watch').addEventListener('click', () => run(async () => {
  if (!verified || chain !== SEPOLIA) throw Error('Sepoliaで発行結果を確認してください。');
  await request({ method: 'wallet_watchAsset', params: { type: 'ERC20', options: { address: verified.address, symbol: 'TSUBU', decimals: 18 } } });
}));
if (provider?.on) {
  provider.on('accountsChanged', () => refresh().catch(show));
  provider.on('chainChanged', () => refresh().catch(show));
}
if (provider) refresh().catch(show);
else $('wallet').textContent = 'ブラウザウォレットが見つかりません';
update();
