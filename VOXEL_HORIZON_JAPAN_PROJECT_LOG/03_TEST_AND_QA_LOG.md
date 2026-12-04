# Test and QA Log

## 2026-12-04 — ChatGPT独立GitHub QA
- GitHub Actions browser-bot QA workflow run: `47300656068`
- QA branch: `p2-independent-bot-qa-20261204`
- 計画: 24車、2,088シナリオ。
- 実行: 102/2,088 (4.9%)。Blocked: 1,986 (95.1%)。Errors: 0。
- 4 shard jobs は成功したが、計画したシナリオの大部分が未実行。したがって全車・全項目が正常という証拠にはならない。
- ハーネス上の意味的弱点: 速度上限キャップ、操作キー解釈、路面変更未実施、reverse/ブレーキ混同など。
- 結論: 450項目規模の追加実行は、botの信頼性を直すまで保留。

## 開発AIから共有されたP2テスト報告
- touch: 34/34
- physics: 38/38
- drive: 15/15
- quality: 24/24
- catalogue: 24台
- LOD: 96
- rollback: 48/48 × 3
- UI overlap: 0/22
- スピン/ヨー修正: 24車×20項目で478/480成功（2件の失敗を報告）
- これらは開発AI側の報告値。ChatGPT独立QAの実行値と合算しない。

## 実機確認
- 対象端末: REDMAGIC Astra（ユーザー訂正済み。iPadではない）
- Android Chromeでの実機操作確認は未完了として扱う。実機で確認済みと推定しない。
