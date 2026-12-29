# TSUBU

<p align="center">
  <img src="assets/tsubu-logo.png" alt="TSUBU logo" width="240">
</p>

**Small units, shared value. — 小さな一粒から、価値がつながる。**

TSUBU は、小規模なコミュニティ内でデジタルトークンを使う実験プロジェクトです。初期ユースケースは特別顧問への感謝を表す「月20粒」のお礼です。

> 実験用であり、現時点で換金性・市場価格・利益・償還を保証するものではありません。法的な給与の代わりには使用せず、有償販売や実際の経済的価値を伴う運用は法務・税務・セキュリティ確認後に検討します。

## トークン仕様 v0.1（実験版）

| 項目 | 仕様 |
| --- | --- |
| 名称・シンボル | TSUBU |
| 規格 | ERC-20 (OpenZeppelin Contracts 5.4.0) |
| 初期供給量 | 100,000,000 TSUBU（仮仕様を実験版に採用） |
| 小数点以下 | 18桁 |
| 追加発行 | 不可 |
| 発行先 | デプロイ時に指定する受取ウォレット |
| 月例のお礼 | 1人20 TSUBU（手動送信。自動支給機能は未実装） |
| 現在の発行状況 | Sepoliaで発行済み（2026-12-28） |
| 本番ネットワーク | 未定・未監査 |

## 公式実験用コントラクト（Sepolia）

2026年12月28日に Sepolia（chain ID 11155111）へデプロイし、総供給量・初回割当先残高・ランタイムバイトコードを確認しました。

- コントラクトアドレス: `0x658949C36dc46db2be0b25404ce98dF265bAEe57`
- [Etherscan: 発行トランザクション](https://sepolia.etherscan.io/tx/0x1ea5b804bd3924660239c3c607db5ed3ed0b5f67d13e5619c1bf9b4da56f5161)
- [Etherscan: TSUBUコントラクト](https://sepolia.etherscan.io/address/0x658949C36dc46db2be0b25404ce98dF265bAEe57)
- [公開テストネット発行証跡](docs/sepolia-issuance.json)

既発行のTSUBUをウォレットに表示する場合は、Sepoliaへ切り替え、上記コントラクトアドレスをカスタムトークンとしてインポートしてください。再発行は不要です。送金には送信者のSepolia ETHが必要です。テストネット上のTSUBUには実際の金銭的価値はありません。

## 公式ダッシュボード

[TSUBU Dashboard](https://konnai36.github.io/tsubu/) — GitHub Pages（main ブランチの /docs）用。発行記録、供給量、公開ウォレット残高、最近の送金履歴を表示する読み取り専用サイトです。Sepolia公開RPCに接続できない場合、発行時の記録を表示します。

## 顧問報酬・半期評価

- [半期評価一覧](https://konnai36.github.io/tsubu/evaluations.html) — 6月決算、7〜12月・1〜6月の年2回。
- [2026年下期評価（第2期上半期）](https://konnai36.github.io/tsubu/review-2026-h2.html)
- [顧問台帳](https://konnai36.github.io/tsubu/advisors.html) — 就任月から月20粒、半期賞与、確認済み受取・懇親会利用履歴。就任月未確認の記録は暫定と明記。
- 飲み会・懇親会での利用を運用方針とし、条件は開催ごとに案内する。現時点で金銭との交換や換金は保証しない。

台帳データは `docs/advisor-data.js` にまとめています。半期ごとの評価ページを追加し、PERIODSに評価・賞与を登録してください。実際の受取・利用は確認できた証跡のみTRANSACTIONSへ追記してください。受取はウォレットへの送金、利用は台帳直接利用とウォレット経由の利用を区分し、二重控除を防ぎます。公開サイトに秘密鍵、シード、個人と紐づくウォレットアドレス、元のLINE履歴は置きません。

## 実行方法

Node.js 20以上が必要です。

```sh
git clone https://github.com/konnai36/tsubu.git
cd tsubu
npm ci --ignore-scripts
npm run build
npm test
```

### ローカル発行

```sh
npm run issue:local
```

ローカルEVM（chain ID 31337）にデプロイし、発行結果とチェーン状態を `.tsubu-local/` に保存します。同じ保存済みチェーンでは再発行しません。ローカル専用の公開既知テスト鍵を使用するため、実際のウォレットや公開ネットワークに流用しないでください。

### Sepolia公開テストネット発行（別インスタンスの開発検証用）

> 公式実験用TSUBUは既に発行済みです。この発行手順は独立した別コントラクトのテスト専用です。

```sh
npm run wallet
```

1. Ethereum対応ウォレットを設定したブラウザで **http://127.0.0.1:8787/** を開く。
2. ウォレットを接続し、Sepoliaネットワークに切り替える。
3. ウォレットにテスト用Sepolia ETHを用意する（ガス代用。実際のETHは不要）。
4. 全量を受け取るウォレットアドレスを確認する。
5. 発行ボタンを押し、署名内容をウォレット上で確認して承認する。
6. トランザクションハッシュを保持し、「結果を確認」でコントラクトアドレス、発行量と初回配布先を検証する。
7. 発行済みコントラクトをウォレットにインポートし、顧問へ20 TSUBUずつ送信する。

発行はウォレットの署名が必須です。秘密鍵・シードフレーズは入力不要です。公開ネットワーク上では、送金先とトランザクション履歴が公開されます。発行ツールはSepoliaのみ接続を許可し、ローカルEVMで一連の動作を検証済みです。公式実験用コントラクトは公開Sepolia上で発行・確認済みです。

開発用発行ページは `docs/deploy.html` に保存しています。ダッシュボード（`docs/index.html`）と区別し、発行済みTSUBUの閲覧にはダッシュボードを利用してください。

## 動作確認

- [x] Solidityコンパイル
- [x] 固定供給量・名称・シンボル・初期配布
- [x] 顧問への20 TSUBU送金
- [x] ERC-20 allowance / transferFrom
- [x] 残高不足・ゼロアドレス発行拒否
- [x] 公開mint等の管理権限がないことを確認
- [x] ウォレット発行・検証手順のローカル統合テスト（本番チェーン拒否）
- [x] ローカルEVMへのデプロイ
- [x] Sepoliaへの発行と発行先残高の確認（専用テスト発行者が署名）
- [ ] 顧問への月例配布

実験結果: [ローカル発行証跡](docs/local-issuance.json) / [Sepolia発行証跡](docs/sepolia-issuance.json)

## 参考

- [Ethereum ERC-20](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/5.x/erc20)
- [厚生労働省：賃金のデジタル払い](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/zigyonushi/shienjigyou/03_00028.html)
