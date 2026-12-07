# VOXEL HORIZON JAPAN — Phase 1 Step 1/2 Status
更新日: 2026-12-07

> 本書はユーザーから共有されたArena.ai作業報告と、この会話で確定した方針を整理したもの。Arena Workspaceの全ファイル・全テストをChatGPTが独立実行した記録ではない。

## 1. プロジェクト方針
- P2を安定した基盤として保護する。
- オープンワールド構想は中止しない。大規模ワールド実装は現時点で凍結し、将来追加できるアーキテクチャを先に整える。
- Arena Workspaceの最新ソースを正本とする。GitHub上の旧ZIP・旧試作を最新ソースとみなさない。
- メインプロンプトは今回更新しない。履歴は本プロジェクトログで管理する。

## 2. Phase 1 Step 1 — P2/P3ソース境界の整理
Arena.ai開発AI報告：
- src/js/500_ui.jsをP2のVH.UIへ復元。
- P3試作UIをsrc/js/500m_ui.js（VH.P500UI）へ分離。
- build.pyはP2ビルドからP3試作ファイルを除外するよう最小変更。
- build_500m.pyはP3専用UIを参照。
- P2ビルドは27セクション、VH.UI定義は1箇所、P2成果物にVH.P500UIなしとの報告。
- Chromium回帰13項目PASS。24台、HOMURA、設定保存/再読込、ドライブモード、走行、カメラ、キーボード、タッチ、コンソールエラー0との報告。
- 8枚のスクリーンショットをqa/p2-step1/に保存したとの報告。
- 正式版HTMLは未変更、MD5 b711cdfe7912baa5c5cb9b5f236adc55との報告。

未実施/未確認：REDMAGIC Astra実機、GitHub Actions、P3試作のブラウザ実行、ChatGPTによるWorkspace独立再検証。

## 3. Phase 1 Step 2 — 設計・監査専用
Arena.ai開発AI報告：
- 作業前ハッシュを46ファイルで記録し、作業後に全件一致。
- コード変更ゼロ。P2正典ソースと公式版HTMLは未変更。
- 10件の設計・監査文書を作成（モジュール一覧、依存関係、アーキテクチャ、Physics Contract、World/Track座標、Chunk/Rendering、Open World拡張、Save/Gameflow、リスク/移行、監査結果）。

主な発見：
- 240_drive.jsにWorldFactory = VH.World || VH.TestTrackの選択機構が存在するとの報告。ただしライフサイクル全体の安全性は未確定。
- 190_sceneと240_driveの循環依存がある。
- P3試作側500_blocks.jsがVH.Blocksを再定義し、P2側200_blocks.jsと衝突する可能性。
- 500_core.jsによるVH.CONFIG/VH.State拡張がP2側へ影響しないか確認が必要。
- 座標系はY上向き、heading 0は北（-Z）と整理。
- localStorage設定キーはvoxelFestival.showroom.v1およびvoxelFestival.touchDrive.v1と報告。

重要な設計矛盾：
- Physics Contractの一部記述ではground/contact/resetSpot必須、heightAt/blockAt任意。
- 別の最終記述ではheightAtも物理契約関数として扱われている。
- 実コードの定義・全呼び出し元を追跡するまで契約確定扱いにしない。

未検証：Worker異常時の復旧、REDMAGIC Astra実機、12km×12km全域のメモリ・性能、Origin Rebasingの必要性、WorldFactoryの実行時ライフサイクル、Scene↔Drive循環依存の安全な解消方法。

## 4. Step 3の予定
「最終アーキテクチャ監査・実装準備判定」を実施する。コード変更は禁止。
重点項目：
1. Physics Contract（特にheightAtの必須/任意）
2. WorldFactoryの初期化・切替・失敗時復旧・破棄
3. Scene↔Drive循環依存
4. P2/P3名前空間とビルド境界
5. 座標系
6. Chunk/Worker/Transferable/異常系
7. Save/Gameflow
8. 10設計文書間の整合性
9. 段階的実装ロードマップの安全性
10. P2保護ハッシュ

最終判定はREADY_FOR_IMPLEMENTATION / READY_WITH_CONDITIONS / NOT_READY / AUDIT_INCOMPLETEのいずれか。証拠不足を隠して合格にしない。

## 5. 実装開始条件
Step 3の監査結果を確認し、未解決の契約・依存関係・復旧設計を確定する。ユーザーが明示的に実装を承認するまではコード変更を開始しない。

## 6. P2保護対象
P2公式版HTML、P2正典ソース、24台の車両とHOMURA、物理、カメラ、入力、タッチ操作、UI、設定保存、オフライン配布方式。

## 7. オープンワールド将来構想（維持）
- 12km×12kmのGUNMA EMPIRE、現代日本風の架空地域
- 道路総延長160km以上、主要道路40本以上
- 1mボクセル、64mチャンク、8m/16m遠距離LOD
- Greedy Meshing、Worker、非同期生成、メモリ解放
- 榛名/秋名モチーフのオリジナル峠道
- NPC/交通/経済/イベントはP4以降。今回は実装しない。

## 8. 次回引き継ぎ
まずStep 3のArena.ai監査結果を確認する。Arena報告と独立検証を混同せず、P2保護とユーザー承認を優先する。
