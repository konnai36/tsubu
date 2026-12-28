# TSUBU

<p align="center">
  <img src="assets/tsubu-logo.png" alt="TSUBU logo" width="280">
</p>

**Small units, shared value. — 小さな一粒から、価値がつながる。**

TSUBU は、小規模なコミュニティ内でデジタルトークンを使うための実験プロジェクトです。技術検証を起点に、将来の利用方法や経済圏の可能性を研究します。

## 初期方針

- 仲間内での無償配布、残高確認、送受信、履歴表示を検証する。
- 感謝・貢献・ゲーム内報酬など、法的な賃金とは別の実験用ポイントとして利用する。
- 最初のテストはローカル環境と Ethereum の Sepolia テストネットで行う。
- 実験用 TSUBU に金銭的価値や換金性を保証しない。
- 実際の給与を置き換えない。金銭的価値の付与、有償販売、取引所への上場は別途法務・税務・セキュリティ面の検討を行うまで実施しない。

## トークン仕様（設計案・未確定）

| 項目 | 初期案 |
| --- | --- |
| 名称・シンボル | TSUBU |
| 規格 | ERC-20 |
| 総供給量 | 100,000,000 TSUBU（仮） |
| 追加発行 | なし（仮） |
| 発行先 | 実験用アドレス |
| ネットワーク | ローカル開発環境 → Sepolia |
| 本番ネットワーク | 未定 |

## ロードマップ

- [x] プロジェクトの初期方針
- [x] ブランドロゴの初期案
- [ ] スマートコントラクト実装（OpenZeppelin ERC-20）
- [ ] 発行総量、送金、残高、失敗時の動作を自動テスト
- [ ] ローカル環境へのデプロイ
- [ ] Sepolia テストネットへのデプロイ
- [ ] 仲間内ウォレット、配布・送受信・取引履歴の実験
- [ ] 実験結果の振り返り、次期計画の策定

## 参考

- [Ethereum ERC-20](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/5.x/erc20)
- [厚生労働省：賃金のデジタル払い](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/zigyonushi/shienjigyou/03_00028.html)

> 現段階は実験用プロジェクトです。トークンは未発行で、金銭的価値や将来の価格上昇を保証するものではありません。
