# Phase Status (2026-12-05)

> 以下は現在までに共有された情報の整理。開発AI報告とChatGPT独立確認を区別する。

| Phase | 内容 | 状態 |
|---|---|---|
| P1 | 車両グラフィック | 基礎車両・展示段階の成果あり。現行リポジトリの実体確認と最終完了判定は別途必要 |
| P2 | 車両物理・操作・カメラ・路面FX | 検証用候補ビルドに品質改善を反映したとの報告。ユーザー実機確認・残課題の判断が必要 |
| P3 | ワールド制作 | 未着手。第一ワールド設計は未確定 |
| P4 | ゲームプレイ | 未着手/計画段階 |
| P5 | 仕上げ | 未着手/計画段階 |
| P6 | 統合QA・オフライン・最終ビルド | 未着手/計画段階 |

## P2 — 2026-12-05 開発AIから共有された追加作業報告
- HOMURA Aピラー内側の黒い出っ張りを左右とも削除。
- NEON KAIのATを専用3段ギアに変更。
- ショールームUIを調整し、画面サイズ29/29で重なりなしとの報告。
- 着地時のダンパー調整。改善は小さく、前後輪の2回接地は残る。
- 路面グリップ表示、土/雪のタイヤスプレー、砂利走行音を追加。物理グリップ自体は変更なしとの報告。
- チェイスカメラの距離/FOV/ドリフト追従/壁回避/垂直スプリングを改善。
- 雪面の白飛び、縦画面の路面バッジ重なりを修正。
- 6台（kei_tora、mochi、yama、gorilla、van、monster）の急角度ウィンドウを修正。通常LODで全24台の窓に穴なし・左右対称との報告。
- 実機確認用候補: `release/voxel-horizon-p2-verification.html`。
- 公式版 `release/voxel-horizon.html` は未変更との報告。P3には未着手。
- テストの詳細は `03_TEST_AND_QA_LOG.md`、修正内容と残課題は `02_BUGFIX_LOG.md` を参照。

## 現在の主な保留事項
- REDMAGIC Astraで候補HTMLを実際に確認する。
- VAN-GO / PROTO-Xのハンドブレーキ関連2件の扱いを決める。
- ジャンプ着地の前後輪2回接地をさらに調整するか判断する。
- 低画質LOD 0.10mで残る窓穴（mochi 176、gorilla/monster各20）を修正するか判断する。
- 路面プローブのブレーキ計測修正の詳細・検証結果を確認する。


## 2026-12-07 — Phase 1 Step 1/2 完了・Step 3監査待ち

### Phase 1 Step 1 — P2/P3ソース境界の復元（Arena.ai開発AI報告）
- src/js/500_ui.jsをP2のVH.UIへ復元し、P3試作UIをsrc/js/500m_ui.js（VH.P500UI）へ分離したとの報告。
- build.pyはP2ビルドからP3試作ファイルを除外する最小変更、build_500m.pyはP3側UI参照先を500m_ui.jsへ変更したとの報告。
- P2ビルド27セクション、VH.UI定義1箇所、P2成果物にVH.P500UIなし、P3試作ファイル除外を確認したとの報告。
- Chromium回帰13項目PASS、24台・HOMURA・設定保存/再読み込み・ドライブモード・移動・カメラ・キーボード・タッチ・コンソールエラー0との報告。
- 8枚のスクリーンショットをqa/p2-step1/に保存したとの報告。
- 正式版HTMLは未変更、MD5 b711cdfe7912baa5c5cb9b5f236adc55との報告。
- REDMAGIC Astra実機、GitHub Actions、P3試作の実行確認は未実施。Arena.ai報告でありChatGPT独立再実行ではない。

### Phase 1 Step 2 — 設計・監査専用（Arena.ai開発AI報告）
- 46ファイルの作業前ハッシュを記録し、作業後に全件一致したとの報告。
- 10件の設計・監査文書を作成。コード変更ゼロ、P2ソースと公式HTMLは未変更との報告。
- 主要発見：240_drive.jsにWorldFactory = VH.World || VH.TestTrackの選択機構があるとの報告。Scene↔Drive循環依存、P3試作側のVH.Blocks再定義、VH.CONFIG/VH.State拡張競合を記録。
- 座標系はY上向き、heading 0は北（-Z）との整理。
- Physics Contractはground/contact/resetSpot必須、heightAt/blockAt任意とする記述と、heightAtも契約関数とする記述が混在。Step 3で実コードの呼び出し元まで照合する。
- Worker失敗時の復旧、REDMAGIC Astra実機、12km全域のメモリ/性能、Origin Rebasingは未検証。
- 最終報告書：phase1-step2-final-report-20261207.md。10設計書の実在・内容はArena Workspace側で管理し、GitHub上にあると未確認のファイルを参照済み扱いしない。

### 現在の判定
- Step 1：Arena.ai報告上完了。独立再検証は未実施。
- Step 2：Arena.ai報告上完了（設計・監査のみ）。独立再検証は未実施。
- Step 3：プロンプト作成済み、実行前。監査専用でコード変更禁止。
- 実装フェーズ：未承認。P2保護を維持する。



## 2026-12-07 — Phase 1 Step 3：最終アーキテクチャ監査・実装準備判定

### 最終判定
**READY_WITH_CONDITIONS**。重大な設計矛盾は確認されなかったが、実装前に設計文書の修正と未確認事項の扱いを確定する必要がある。実装開始は未承認であり、ユーザーの明示承認待ち。

### 監査報告書（Arena.ai開発AI報告）
- 添付・共有された最終報告書：`phase1-step3-final-architecture-audit-20261207.md`。
- Step 2の10設計文書と実コードをA〜Kの項目で照合したとの報告。
- Physics Contract：`ground`/`contact`は物理から直接・必須に呼ばれる。`resetSpot`は存在チェック付きで任意。`heightAt`/`blockAt`は物理から直接呼ばれず、任意。
- WorldFactory：二重初期化防止、buildScene失敗時に旧trackを保持するtry/catch、車両位置保持を確認。`createWorld()`自体の実行時失敗時フォールバックは未確認。
- Scene↔Drive循環依存は実在。Scene→Driveの呼出方向を維持し、Drive→Sceneの内部参照を公開API経由にする案Aを推奨。
- P2/P3：`VH.Blocks`の再定義、`VH.CONFIG`/`VH.State`の拡張競合は実在するが、P2ビルドはP3試作を除外するためP2は保護されるとの報告。P3試作側の名前空間分離が必要。
- 座標系：Y上向き、heading 0=北（-Z）、ラジアンで一致。
- Chunk/Worker：TransferableとGeometry/Materialのdispose処理を確認。7状態の明示的状態遷移、生成中キャンセル、古い結果破棄、重複生成防止、クラッシュ時再試行は未確認または未実装。
- Save：localStorage設定キー2箇所と保存/読込処理を確認。ベストタイム等の進行データ保存は未実装。
- オープンワールド構想（12km×12km、GUNMA EMPIRE、道路160km+/主要道路40本+、1mボクセル、64mチャンク、8m/16m LOD、Greedy Meshing、オリジナル峠道）は維持。
- 初期化順序UI→Scene→select→フレームループを確認。必須モジュール未定義時やWorker起動不能時の明示的復旧は未確認。
- Step 2後から46ファイル全一致、公式HTML MD5 `b711cdfe7912baa5c5cb9b5f236adc55`不変との報告。

### 文書修正が必要な点
1. Step 2文書4（physics-contract）：`resetSpot`が表では任意、3.1節では必須契約に含まれる。実コードに合わせ「任意（存在時はリセットに使用、フォールバック付き）」へ統一する。
2. Step 2文書9/10：ロードマップの粒度・番号が異なる。文書10の6ステップと文書9の大枠ステップ0〜4の対応を注記する。

### 未確認・未検証事項（完了扱い禁止）
- `createWorld()`実行時失敗時のTestTrackフォールバック。
- World破棄時のGeometry/Material明示解放（240_drive側ではscene.removeのみ確認との報告）。
- Chunk/Workerの7状態管理、キャンセル、古い結果破棄、重複生成防止、クラッシュ/タイムアウト再試行。
- REDMAGIC Astra実機性能、FPS/RAM/GPU、チャンク生成時間、長時間メモリ増加、低メモリ復旧。
- チャンク境界の段差/隙間、遠近LOD高さずれ、ブラウザでのWorld差し替え。
- GitHub Actions未実施。

### 実装ロードマップ評価
報告書は、P3名前空間分離→Scene↔Drive循環依存解消→ChunkManager正式化→VH.World正式化→Save独立化→REDMAGIC Astra実測の6段階を提案。ステップ2はP2の190_scene.js/240_drive.jsを変更するため、変更前後ハッシュ・最小差分・P2回帰13項目が必須。各段階でユーザー承認を得る。

### 必須の保護条件
- Step 3でコード変更0、P2公式版変更0、P2正典ソース変更0、P3実装変更0とのArena.ai報告。
- P2公式HTML、P2正典ソース、24台の車両/HOMURA、物理、カメラ、入力、タッチ、UI、設定保存、オフライン配布方式を無断変更しない。
- Arena Workspaceを最新ソースの正本とする。GitHub上の旧ZIP/試作を最新と決めつけない。
- Arena.aiの報告とChatGPTの独立検証を混同しない。
- オープンワールドは将来拡張として維持し、現時点で大規模実装は開始しない。

### 次の作業
Phase 1 Step 4「設計文書の整合性修正・実装前条件の確定」。この段階は設計文書と監査記録のみを対象とし、ゲームコード・HTML・CSS・ビルドスクリプト変更は禁止。Step 4完了後も実装開始には別途ユーザーの明示承認が必要。
