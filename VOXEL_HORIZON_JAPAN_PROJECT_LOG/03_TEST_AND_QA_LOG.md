# Test and QA Log

## 2026-12-05 — P2 品質改善・検証ビルド（開発AI報告）

対象候補: `release/voxel-horizon-p2-verification.html`
公式版: `release/voxel-horizon.html` は未変更との報告（MD5先頭 `5a03c6da…`）。
以下の結果は開発AIからの報告値。ChatGPTによる独立再実行・REDMAGIC Astra実機確認ではない。

| 項目 | 報告結果 | 注記 |
|---|---:|---|
| Physics | 38/38 PASS | カメラ垂直加速度の修正後に再実行 |
| Camera | 15/15 PASS | 加速度最大2.87 cm/frame²（上限3） |
| Drive | 15/15 PASS | 候補ビルド |
| Touch | 34/34 PASS | 全24台のタッチテスト完了との報告 |
| Gear | 24/24 PASS | NEON KAI含む全車 |
| UI overlap | 29/29 PASS | 画面サイズ別。修正前25/29 |
| Browser / quality / catalogue / runtime | エラー0との報告 | 個別の全件ログは本メモに未添付 |
| Vehicle audit | 478/480 | VAN-GO / PROTO-Xの既知ハンドブレーキ2件。新規失敗なしとの報告 |
| Rollback | 36 FAIL | 意図した差分。窓補正した6台が旧形状と異なるため。HOMURAと他18台はPASSとの報告 |
| 400 km/h帯 | 未到達 | 最速PROTO-X 385 km/h。未到達をPASS扱いしない |

### 追加検証・画像確認
- HOMURAのAピラー: 左右の運転席視点と3方向の画像で黒いバーが消えたとの報告。外装チェックサムは不変。
- GORILLA / MONSTERほか窓: 6台を修正し、他18台は全LODでボディグリッド不変。通常画質で全24台に穴なし・左右対称との報告。
- チェイスカメラ: 高速時の車体サイズと前方視界、段差時の上下追従を画像・数値で確認したとの報告。
- 雪面: 修正前後画像で白飛びの改善を確認。縦画面で路面バッジを移動後、車体と重ならないことを確認したとの報告。
- ジャンプ着地: HOMURA、GORILLA、MONSTER、VAN、YAMA等の軽量/重量車を比較。改善は小さく、GORILLAの揺れの往復が1回減少。HOMURAは跳ね返りなしを維持。前後輪の2回接地は残る。
- スピン再現: 10,710回中、CONT 5 / SPIN 29、すべてAssist Offとの報告。以前のスピン修正時の数値と一致し、回帰なしとの判断。
- Surface-probe braking measurement: 修正作業ログはあるが、最終結果の数値・専用テスト詳細は報告なし。

### テストの解釈・制限
- 36件のrollback FAILは窓補正6台の意図した形状差に由来するという開発AIの説明。一般的な回帰失敗と同一視しないが、旧形状への完全一致を意味するテストではなくなっている。
- 478/480の2件は既知のハンドブレーキ問題として残る。
- 400 km/hテスト帯は未到達であり、合格ではない。
- これらの数値をChatGPT独立GitHub QAの102/2,088実行結果と合算しない。
- 実機確認用の候補ファイルが生成された段階。ユーザーのREDMAGIC Astraでの確認前に実機合格としない。

## 2026-12-04 — ChatGPT独立GitHub QA
- GitHub Actions browser-bot QA workflow run: `47300656068`
- QA branch: `p2-independent-bot-qa-20261204`
- 計画: 24車、2,088シナリオ。
- 実行: 102/2,088 (4.9%)。Blocked: 1,986 (95.1%)。Errors: 0。
- 4 shard jobs は成功したが、計画したシナリオの大部分が未実行。したがって全車・全項目が正常という証拠にはならない。
- ハーネス上の意味的弱点: 速度上限キャップ、操作キー解釈、路面変更未実施、reverse/ブレーキ混同など。
- 結論: 450項目規模の追加実行は、botの信頼性を直すまで保留。

## 開発AIから共有されたP2テスト報告（12/05以前）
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
- 今回の検証用候補ファイルはユーザーの実機確認待ち。Android Chromeでの最終確認を完了扱いにしない。
