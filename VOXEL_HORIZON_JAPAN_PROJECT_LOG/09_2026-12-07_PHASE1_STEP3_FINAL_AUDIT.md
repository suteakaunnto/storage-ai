# VOXEL HORIZON JAPAN — Phase 1 Step 3 最終アーキテクチャ監査
更新日: 2026-12-07

> 出典：ユーザーが共有したArena.aiの最終監査報告書 `phase1-step3-final-architecture-audit-20261207.md`。以下は報告内容の記録であり、ChatGPTがArena Workspaceのコードやテストを独立実行した結果ではない。

## 1. 最終判定
**READY_WITH_CONDITIONS**。

重大な設計矛盾は確認されなかったが、実装前に設計文書の修正と未確認事項の整理が必要。実装開始は未承認。ユーザーの明示承認を待つ。

## 2. 監査範囲
- P2物理：`210_vehicle_physics.js`
- P2テストコース：`215_test_track.js`
- P2ドライブ：`240_drive.js`
- P2シーン：`190_scene.js`
- P2入口：`900_main.js`
- P2入力/UI：`220_input.js`、`222_touch_controls.js`、`500_ui.js`
- P2ブロック：`200_blocks.js`
- P3試作：`500_blocks.js`、`500_core.js`、`500_mesh.js`、`500_terrain.js`、`150_p3_world.js`
- ビルド：`tools/build.py`
- 公式版HTML、Step 2設計書10件、46ファイルのハッシュ基準

## 3. 監査項目別結果

### A. Physics Contract — CONTRACT_CONFIRMED
| 関数 | 実コードでの利用 | 判定 |
|---|---|---|
| `ground` | 物理から直接・必須に呼出 | 必須 |
| `contact` | 衝突応答から直接呼出。nullチェックあり | 必須 |
| `resetSpot` | 存在チェック付きでリセット時に使用 | 任意（存在時に使用） |
| `heightAt` | 物理から直接呼出なし | 任意 |
| `blockAt` | 物理から直接呼出なし | 任意 |

Track(A)↔Track(B)はWorldコントラクト経由で差し替え可能との監査結果。ground/contactのNaN時挙動は未確定。

### B. WorldFactory — WARN
- VH.World/VH.TestTrackの選択、二重初期化防止、buildSceneのtry/catch、車両位置保持を確認。
- buildScene失敗時は旧trackを保持。
- `createWorld()`実行時失敗時のTestTrackフォールバックは未確認。
- `240_drive.js`では古いtrackをscene.removeするが、Geometry/Materialの明示的disposeは未確認。
- 走行中の物理は`this.world`を参照。報告書では、_terrainDirtyによる再生成はtrackのみであり、`st.world`そのものの切替とは区別されている。

### C. Scene↔Drive循環依存 — WARN
- 循環依存は実在。
- 推奨案A：Scene→Driveの呼出方向は維持し、Drive→Sceneの内部参照をSceneの公開API経由へ変更。
- 変更対象は主に`190_scene.js`と`240_drive.js`。P2回帰テストと最小差分が必須。

### D. P2/P3境界 — PASS（P2）
- `200_blocks.js`と`500_blocks.js`の両方が`VH.Blocks`を定義。
- `500_core.js`は`VH.CONFIG`/`VH.State`を拡張。
- P2ビルドはbuild.pyのP3_PROTOTYPE除外によりP3試作ファイルを含まないとの報告。
- P3試作側で`VH.P500Blocks`、`VH.P3_CONFIG`等に分離する方針。

### E. 座標系 — PASS
- +X右、+Y上、-Z前方。
- heading 0=北（-Z）、時計回り正、角度単位ラジアン。
- 物理・World・Cameraで定義が一致。
- チャンク境界の段差/隙間、LOD高さ差は未実測。
- Origin Rebasingは未実装。導入する場合は物理・描画・地形で一貫適用が必要。

### F. Chunk/Worker — WARN
- Transferable（postMessage第2引数）を確認。
- Worker生成、Geometry/Material.dispose、距離超過チャンク破棄、全チャンクdisposeを確認。
- 7状態（UNLOADED/QUEUED/GENERATING/READY/ACTIVE/EVICTING/FAILED）の明示的状態遷移は未確認。
- Workerキャンセル、古い結果破棄、重複生成防止、クラッシュ/タイムアウト時再試行、再試行上限は未確認または未実装。
- モバイル性能は全項目未計測。

### G. Save/Gameflow — PASS
- localStorageキー：`voxelFestival.showroom.v1`、`voxelFestival.touchDrive.v1`。
- 保存/読込、try/catchによる失敗時の初期値フォールバックを確認。
- バージョン移行ロジック、IndexedDB移行、ベストタイム等のゲーム進行データ保存は未実装。

### H. オープンワールド接続 — PASS（設計上）
以下の仕様は維持・削除なしとの報告：
- 12km×12km、GUNMA EMPIRE、現代日本風の架空地域。
- 道路160km以上、主要道路40本以上。
- 市街地・郊外・山岳・峠道。
- 1mボクセル、64mチャンク、8m/16m遠距離LOD、Greedy Meshing。
- Worker、非同期生成、メモリ解放。
- 榛名/秋名モチーフのオリジナル峠道。実在作品の名称・ロゴ・デザインをコピーしない。
- NPC/交通/経済/イベントはP4以降。

### I. 初期化順序・復旧 — WARN
- UI→Scene→Scene.select（非同期）→requestAnimationFrameの順序を確認。
- WebGL利用不能時のエラー表示あり。
- 必須モジュール未定義時、Worker起動不能時、createWorld失敗時、途中Geometry残留、初期化複数回実行の明示的復旧は未確認または部分確認。

### J. 文書整合性
**文書4の内部矛盾**：表ではresetSpot任意、3.1節では必須契約に含める。実コードに合わせ「任意（存在時はリセットに使用、フォールバック付き）」へ統一する。

**文書9/10の軽微な不整合**：ロードマップの粒度・ステップ番号が異なる。文書10の6ステップと文書9の大枠ステップ0〜4の対応関係を注記する。

### K. 実装ロードマップ — PASS（条件付き）
1. P3試作のVH.Blocks/CONFIG/State分離。
2. Scene↔Drive循環依存解消（案A）。
3. ChunkManager正式化（7状態、キャンセル、再試行）。
4. VH.World正式化（道路網・チャンク統合）。
5. Saveモジュール独立化。
6. REDMAGIC Astra実測。

ステップ2はP2ソースを変更するため、最小差分、変更前後ハッシュ、P2回帰13項目を必須とする。

## 4. 未検証項目（完了扱い禁止）
- GitHub Actions未実施。
- REDMAGIC Astra実機、FPS/RAM/GPU、チャンク生成時間、Worker数、長時間メモリ増加、低メモリ復旧は未計測。
- チャンク境界、LOD高さ、ブラウザWorld差し替えは未実測。
- createWorld実行時失敗の復旧、Worldの明示的dispose、必須モジュール未定義時の復旧、Worker起動不能時の復旧は未確認。

## 5. P2保護ハッシュ
Arena.ai報告：Step 2終了時のafter基準46ファイルとStep 3後の46ファイルが全一致。変更/欠落0。公式版HTML MD5は`b711cdfe7912baa5c5cb9b5f236adc55`で不変。これは報告書に記載された結果であり、ChatGPTが独立にハッシュを再計算したものではない。

## 6. Step 3作業量
- コード変更：0（報告）
- P2公式版変更：0（報告）
- P2正典ソース変更：0（報告）
- P3実装変更：0（報告）
- 最終監査報告書新規作成：1
- 実装開始：未承認

## 7. Step 4への引き継ぎ
Step 4は設計文書の整合性修正と実装前条件の確定に限定する。
1. 文書4のresetSpotを任意に統一。
2. 文書9/10のロードマップ対応を明記。
3. createWorld失敗時復旧、World破棄時の明示的メモリ解放、Worker異常系を実装要件または未確認条件として整理。
4. 証拠・行番号・変更差分を記録。
5. コード、HTML、CSS、ビルドスクリプト、P2/P3実装ファイルは変更禁止。
6. 作業前後ハッシュを比較し、コードと公式版HTMLが不変であることを確認。
7. Step 4終了後も実装開始はユーザーの明示承認待ち。
