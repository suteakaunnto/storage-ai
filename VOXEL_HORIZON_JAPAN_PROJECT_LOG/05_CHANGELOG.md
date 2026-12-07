# Changelog

## 2026-12-05 — TermuxからGitHubへのHOMURA参考資料バックアップ送信

### バックアップファイル
- ファイル：`homura-interior-references-20261202.zip`
- 内容：HOMURA内装参考写真81枚と取得記録
- サイズ：34,626,403 bytes（約34.63 MB）
- GitHub保存先：`backups/2026-12-05-workspace-cleanup/homura-interior-references-20261202.zip`
- 送信前にTermuxで `unzip -t` を実行し、`No errors detected in compressed data` を確認。

### 送信手順とトラブルシューティング
1. REDMAGIC AstraのTermuxにGitを導入し、Android共有ストレージへのアクセスを設定。
2. `suteakaunnto/storage-ai` の `VOXEL-HORIZON-JAPAN` ブランチをclone。
3. 対象ZIPだけを `backups/2026-12-05-workspace-cleanup/` にコピー。他のZIPやDownloadフォルダ全体は送信対象にしない。
4. `git diff --cached --stat` で対象が34,626,403 bytesのZIP 1ファイルだけであることを確認。
5. Gitのuser.name / user.email未設定で最初のcommitが失敗したため、`git config --global user.name "suteakaunnto"` とGitHub登録メールアドレスを設定して再実行。
6. ローカルcommit成功：`1ec838f` — `backup: add HOMURA interior reference archive`。
7. Fine-grained PATによるHTTPS pushは403（Permission denied）で複数回失敗。リポジトリ選択・Contents Read and write等を確認しても解決しなかった。
8. TermuxにGitHub CLIを導入：`pkg install gh`。
9. `gh auth login` でGitHub.com / HTTPS / Git operations認証あり / Login with a web browserを選び、ブラウザ認証を完了。
10. `gh auth status` でアカウント `suteakaunnto`、Active account、HTTPS、`repo` scopeを確認。
11. `gh auth setup-git` の後、`git push origin VOXEL-HORIZON-JAPAN` を実行して成功。

### push成功の確認ログ
```text
Enumerating objects: 8, done.
Counting objects: 100% (8/8), done.
Writing objects: 100% (5/5), 33.02 MiB | 6.92 MiB/s, done.
To https://github.com/suteakaunnto/storage-ai.git
   03a6de3..1ec838f  VOXEL-HORIZON-JAPAN -> VOXEL-HORIZON-JAPAN
```

### 今後の再利用メモ
- TermuxでHTTPS pushがPATの403で進まない場合、PATを何度も再発行する前にGitHub CLIのブラウザ認証を試す。
- 基本手順：`pkg install gh` → `gh auth login`（GitHub.com、HTTPS、Git認証Yes、ブラウザ認証）→ `gh auth status` → `gh auth setup-git` → `git push origin VOXEL-HORIZON-JAPAN`。
- ワンタイムコードやトークンをチャットに貼らない。ブラウザ上のGitHub認証画面に入力する。
- commitとpushは別工程。commit成功だけではGitHubに反映されないため、push成功ログまで確認する。
- 34.63MBのZIPはGitHub Web画面の通常アップロード上限を超えたため、TermuxのGit pushを使用した。

## 2026-12-05 — P2 品質改善・検証ビルド

開発AIから共有された作業ログと完了報告を記録。以下は開発AIの報告内容であり、ChatGPTがソースや実機で独立再検証した結果ではない。

- HOMURA RT-Aの左右Aピラー内側にあった黒い階段状ブロックを削除。ピラー枠・ダッシュ・ドア・Bピラーは維持。運転席3方向の画像で消失を確認したとの報告。外装チェックサムは修正前後で一致。
- NEON KAIのATを1速固定から専用3段ギアへ変更。他23台は変更なし。シフトポイントは1→2速106 km/h、2→3速143 km/h、最高8,225 rpm。0-100 km/h 3.18秒と最高速は従来値を維持したとの報告。
- ショールームUIの高さ521〜700px向けレイアウトを調整。REDMAGIC 2サイズ、960×540、900×560で発生していた性能パネルと下部バーの重なりを解消。29/29サイズで重なりなしとの報告。
- ジャンプ着地時だけダンパーを弱める調整。GORILLAは揺れの往復が1回減少、HOMURAは従来どおり跳ね返りなし。前輪・後輪が順番に2回接地する挙動は残存し、改善幅は小さいと報告。
- 路面の違いを視覚・聴覚で伝えるため、路面グリップ表示バッジ、土/雪のタイヤスプレー、砂利走行音を追加。報告されたグリップ値はアスファルト1.12G、砂利0.64、砂0.42、雪0.39、氷0.19。物理グリップ自体は変更していないとの報告。
- チェイスカメラを調整。最高速付近の後方距離を約19mから約7.7mへ、FOV最大値を82°から66°へ抑制。車体サイズに応じた自動調整、ドリフト時の向き、壁への埋まり防止、段差時の上下揺れを改善。垂直追従を一次フィルターから臨界減衰スプリングへ変更し、最大加速度を3.38から2.87 cm/frame²へ低減したとの報告。
- 雪面の日なたでの白飛びを抑制。走行中ブルームの閾値を1.9から4.5へ変更。雪の白さ、車体、コース、速度表示の視認性を維持。縦画面で車体に重なっていた路面バッジを空き領域へ移動。
- GORILLA TRUCKを含む6台（kei_tora、mochi、yama、gorilla、van、monster）の急角度ウィンドウで発生する車体色バーと1ブロックの隙間を修正。傾斜判定しきい値1.35を採用。残り18台は全LODでボディボクセルグリッドがbyte-identicalとの報告。
- 雪煙などの粒子がカメラから約4m以内に入った場合にフェードアウトする処理を追加。
- 路面プローブのブレーキ計測を修正する作業を実施したとの途中ログあり。ただし最終報告に具体的な修正内容・数値・個別テスト結果がないため、詳細は未確定として扱う。
- 実機確認用の候補ファイルは `release/voxel-horizon-p2-verification.html`。公式版 `release/voxel-horizon.html` は上書きしておらず、報告されたMD5先頭は `5a03c6da…`。P3には進んでいない。
- 詳細な不具合・検証内容は `02_BUGFIX_LOG.md` と `03_TEST_AND_QA_LOG.md` を参照。

### 開発AIに送った修正依頼・作業指示の記録
ユーザーが共有した開発AIの作業経過メッセージと完了報告から、依頼内容を要約。送信時の完全なプロンプト原文は共有されていないため、以下は原文引用ではない。

1. HOMURAと複数車種でジャンプ・着地挙動をシミュレーションし、着地後の跳ね返りや重い車両への副作用を比較する。
2. REDMAGIC Astraで撮影した着地後画像を確認し、視覚的な挙動を評価する。
3. 候補ビルドでブラウザ走行テストを実行する。
4. 路面プローブのブレーキ計測を修正する。
5. チェイスカメラ、雪面表示、路面表示を実ブラウザ画像で確認する。
6. GORILLA TRUCKの窓上端とルーフの間にある1ブロックの隙間を調査・修正し、他車種への影響をボクセルグリッドのハッシュ比較で限定する。
7. 既存物理テストで検出されたカメラ垂直加速度超過（3 cm/frame²上限）を調査し、段差ブロック接触時の急な追従を滑らかにする。臨界減衰スプリングを採用し再テストする。
8. 雪面の白飛びを修正し、雪の白さと車・コースの視認性を両立する。カメラ近傍の粒子フェードも追加する。
9. 縦画面で路面バッジが車体に重なる問題を修正し、画面サイズ別に再検査する。
10. HOMURA Aピラー左右の黒い出っ張りを修正し、運転席視点と外装不変を確認する。
11. 最終候補ビルドで走行・タッチ・物理・カメラ・品質・ロールバック等の回帰テストを再実行し、変更点と復元手順をQA READMEに記録する。

## 2026-12-04
- P2のタッチ操作、物理、スタビリティ制御、追従カメラ、路面FXに関する開発AI報告を整理。
- ChatGPT独立GitHub QAの実行率不足（102/2,088、4.9%）とハーネスの意味的弱点を記録。
- HOMURA RT-A内装v2の微調整とQA内容を、ブランチ直下READMEから要約。
- P3ワールド案（10×10km基準、12×12/14×14km拡張候補）と未決事項を記録。
- プロジェクトの継続記録用フォルダを作成。


## 2026-12-05 — Arena.ai Workspace整理完了・次の確認対象

- Arena.ai側の報告で、GitHubへ退避済みのZIP 5件を、ファイル名と作成時SHA-256の一致確認後にWorkspaceから削除した。対象は `homura-interior-references-20261202.zip`、`homura-interior-qa-history-20261202.zip`、`car-model-audit-history-20261202.zip`、`p2-spinfix-archive-20261202.zip`、`p2-quality-extra-screenshots-20261202.zip`。
- Workspace容量は77.06 MBから21.28 MBへ減少（55.77 MB削減）。整理開始前93.02 MBからの累計削減は71.74 MB。ファイル数は407から402。
- `backup/p2-quality-before/` は72/72 OK、公式版HTMLと実機確認用HTMLのMD5は変更なしとの報告。Arena.ai側の報告であり、ChatGPTによるWorkspace独立検証ではない。
- GitHub保管先と詳細は `backups/2026-12-05-workspace-cleanup/README.md` を参照。

### 新たに確認されたチェースカメラ症状（未修正・調査待ち）
- 既存のカメラ改善（後方距離の制限、FOV調整、車体サイズに応じた調整、垂直追従の臨界減衰スプリング化、壁への埋まり防止等）は2026-12-05の開発AI報告に記録済み。
- その後、ユーザーから「通常の道路を直進しているだけでも、カメラが徐々に車両へ近づき、近づきすぎると急に後方へ戻る」症状が報告された。
- この症状は既存のカメラ改善と区別して扱い、現時点では未解決・未検証。次の作業対象はチェースカメラの距離変動原因の調査と修正。
- 調査候補：距離補間/スムージング、フレームレート依存、速度・加速度連動、障害物回避/衝突判定、目標位置と実位置の不一致、複数更新処理、モード切替時の状態残留。
- 対象外：車両物理、サスペンション、タイヤ、エンジン、UI、車両モデルなど無関係な機能。


## 2026-12-05 — チェースカメラ距離変動修正（補間位置の不一致）

Arena.ai開発AIから共有された修正完了報告を記録。以下の数値・テスト結果は開発AIの報告に基づき、ChatGPTがソースコードやREDMAGIC Astra実機で独立再検証した結果ではない。

### 根本原因
- 物理シミュレーションは120Hzで更新され、描画車両は直前2回の物理状態を補間した位置・向きで表示されていた。
- カメラだけが補間前の最新物理位置・向きを追跡していたため、描画中の車両との基準位置に最大1物理ステップのずれが生じていた。
- 画面更新が正確な60/30Hzからわずかにずれると、このずれが時間をかけて変化し、約10秒周期の接近と1フレームでの復帰として見えていた。144/90Hzや不規則なフレーム時間では細かな揺れも発生。
- 障害物回避、Gによる距離変化、速度依存距離、モード切替時の古い値、別処理による距離上書きは計測上原因ではなかったとの報告。

### 修正内容
- `src/js/240_drive.js`: 描画と同じ補間後の車両位置・向きをカメラへ渡す。
- `src/js/230_chase_camera.js`: 渡された補間後の位置・向きを基準にChase / Far / Bumperのカメラ位置を計算。
- 距離、高さ、FOV、スプリング、障害物回避などのTUNING数値は変更なし。車両物理・UI・車両モデルも変更なしとの報告。
- 新規端末用ビルド：`release/voxel-horizon-p2-camfix.html`。
- 正式版 `release/voxel-horizon.html` と既存検証版は変更なし（MD5照合との報告）。
- 復元用ファイル：`backup/chase-camera-fix-before/` 内の変更前2ファイルを `src/js/` に戻して再ビルド。
- 新規テスト：`tools/p2q/camera-stability-test.cjs`。計測記録：`qa/p2-quality/camera-stability/`。

### 修正前後の計測（開発AI報告）
- 必須8項目：修正前2/8、修正後8/8。
- HOMURAの一定速度直進での距離振れ幅：59.94/60.05Hz・100km/hで0.231→0.004m、200km/hで0.46→0.018m。120.3Hz、90Hz、144Hz、不規則フレーム時間でも大幅改善。
- 1フレーム5cm超の急な戻り：最大1,152回→0回。
- 距離変化速度の最大値：55.9→1.57m/s。
- 加減速、S字、ハイスピードコーナー、旋回後直進、モード切替、低速停止、複数車種、30〜144Hz・不規則フレーム時間を検査。
- 既存テスト：physics 38/38、camera 15/15、drive-browser 15/15、touch-browser、browser-test、quality-regression、catalogue、runtime合格。UI重なり0/22。
- Chase / Far / Bumperの画面キャプチャも確認。BumperでHOMURAのボンネットとポップアップライトが見える構図は修正前ビルドの低速時にも同じで、既存仕様と確認したとの報告。

### 実機確認・容量
- REDMAGIC Astra実機での体感確認は未実施。ユーザーが `release/voxel-horizon-p2-camfix.html` を実機で開いて確認する必要がある。
- Workspace：21,282,674 B / 402 files → 22,653,638 B / 426 files（+1,370,964 B、+24 files）。
- 作業用 `node_modules` は削除済み。テストにより `line-count.json` と `qa/v03/regression.json` が上書きされたとの報告。
- 既存のVAN-GO / PROTO-Xハンドブレーキ、ジャンプ時の二重接地、0.10m LOD窓穴は引き続き別件として要確認。

### 状態
開発AIの自動計測・回帰テスト上は修正完了。実機体感確認は未完了のため、プロジェクト全体での最終完了扱いにはしない。


## 2026-12-05 — チェースカメラ修正のREDMAGIC Astra実機確認完了

- ユーザーが `release/voxel-horizon-p2-camfix.html` をREDMAGIC Astraで確認し、カメラの距離変動問題が正常に直っていることを報告。
- これにより、前項で「実機確認待ち」としていたチェースカメラ距離変動修正は、ユーザー実機確認も完了した状態へ更新。
- 開発AIの計測結果（安定性8/8、急な戻り1,152回→0回、既存回帰テスト合格）とユーザー実機での正常動作確認を合わせ、今回のカメラ不具合は修正完了として扱う。
- 今後の作業では、今回正常確認されたカメラ処理を不用意に変更・再調整しない。別件のショールームUI重なり修正とは作業範囲を分離する。


## 2026-12-07 — Phase 1 Step 1/2：P2/P3境界整理と設計監査

### Step 1（Arena.ai開発AI報告）
- P2のVH.UIとP3試作のVH.P500UIのソース混在を修正し、別ファイルへ分離したとの報告。
- P2ビルドからP3試作ファイルを除外。P3ビルドは専用UIファイルを参照する構成へ変更したとの報告。
- Chromium回帰13項目PASS、24台/HOMURA/設定/入力/カメラ等を確認したとの報告。
- 正式版HTMLは未変更、MD5 b711cdfe7912baa5c5cb9b5f236adc55との報告。実機とGitHub Actionsは未実施。

### Step 2（Arena.ai開発AI報告）
- 46ファイルの前後ハッシュ一致、コード変更ゼロとの報告。
- モジュール一覧、依存関係、アーキテクチャ、Physics Contract、World/Track座標、Chunk/Rendering、将来拡張、Save/Gameflow、リスク/移行、監査結果の10文書を作成。
- WorldFactoryの存在、Scene↔Drive循環依存、P3試作側の名前空間衝突を主要監査対象として整理。
- heightAtの必須/任意に文書間の不整合が残るため、最終確定は保留。
- 12kmワールドの実測性能、Worker異常系、実機動作、Origin Rebasingは未検証。

※上記はArena.aiから共有された報告の記録。ChatGPTがWorkspaceの変更や全テストを独立確認したという意味ではない。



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
