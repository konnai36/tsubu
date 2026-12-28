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
| 現在の発行状況 | ローカルEVMで発行・検証済み。Sepolia上は未発行 |
| 本番ネットワーク | 未定・未監査 |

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

### Sepolia公開テストネット発行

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

発行はウォレットの署名が必須です。秘密鍵・シードフレーズは入力不要です。公開ネットワーク上では、送金先とトランザクション履歴が公開されます。発行ツールはSepoliaのみ接続を許可し、ローカルEVMで一連の動作を検証済みです。公開Sepolia上の実取引は未実施です。

`docs/` は静的な発行ページです。必要に応じてGitHub Pages（mainブランチの/docs）で公開できます。現時点で公開Pagesの構成は行っていません。

## 動作確認

- [x] Solidityコンパイル
- [x] 固定供給量・名称・シンボル・初期配布
- [x] 顧問への20 TSUBU送金
- [x] ERC-20 allowance / transferFrom
- [x] 残高不足・ゼロアドレス発行拒否
- [x] 公開mint等の管理権限がないことを確認
- [x] ウォレット発行・検証手順のローカル統合テスト（本番チェーン拒否）
- [x] ローカルEVMへのデプロイ
- [ ] 実ユーザーのウォレット署名によるSepoliaへの発行
- [ ] 顧問への月例配布

実験結果: [ローカル発行証跡](docs/local-issuance.json)

## 参考

- [Ethereum ERC-20](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/5.x/erc20)
- [厚生労働省：賃金のデジタル払い](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/zigyonushi/shienjigyou/03_00028.html)
