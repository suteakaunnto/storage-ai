# 1. 初期ファイル監査報告（Initial File Audit Report）

**プロジェクト**: VOXEL HORIZON JAPAN
**フェーズ**: Phase 0（保全と監査 — コード変更禁止）
**作成日時**: 2026-12-15

---

## 1.1 初期ワークスペースおよび提供ファイル保全状況

1. **監査開始前のワークスペース**:
   - `c:\Users\Owner\Downloads\VOXEL_HORIZON_ANTIGRAVITY` は空ディレクトリ（`[]`）であることを確認済み。
2. **初期提供ファイル**:
   - `VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip`（アップロード元実体: `media_1797336093997_2ca8b91e.zip`、サイズ `386,803 bytes` 相当・ZIP内部73エントリ）
   - `メインプロンプト.md`（指示プロンプト本文として全文提供）
3. **保全処理**:
   - ZIP原本を `backups/initial/VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip` へ無改変コピーし、SHA-256 一致を確認済み。
   - `メインプロンプト.md` の全文を `backups/initial/メインプロンプト.md` へ保全済み。
   - ZIP内部構造（空ディレクトリ `assets/audio/`, `assets/images/`, `assets/other/`, `assets/shaders/`, `assets/textures/` を含む全73エントリ・49ファイル）をそのまま維持して `VEHICLE_DRIVING_SYSTEM_ARCHIVE/` へ展開済み。
   - 全ファイルの SHA-256 を `backups/initial/SHA256_RECORDS.txt` に記録済み。

### ハッシュ記録（初期保全対象）
| 対象 | SHA-256 | 照合結果 |
|---|---|---|
| アップロード原本 ZIP | `27D9BD9D43EC487D50195DA61CA91081E97FC32146DA978821A8067D2F123B93` | 原本確認済み |
| バックアップ ZIP (`backups/initial/VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip`) | `27D9BD9D43EC487D50195DA61CA91081E97FC32146DA978821A8067D2F123B93` | 原本と完全一致 |
| 展開先 `SHA256SUMS.txt` 記載の48ファイル | 全48件 (`SHA256SUMS.txt` 自身除く48件) | **48 OK / 0 FAIL** |
| 展開先総ファイル数 | 49ファイル（48ファイル + `SHA256SUMS.txt`）+ 空アセットフォルダ5件 | 欠損・破損なし |

---

## 1.2 アーカイブ構成と実コードの監査所見（重要発見事項）

アーカイブ内のドキュメント群（`README.md`, `MANIFEST.md`, `integration/*`, `validation/*`）と実ソースコード（`source/`, `libraries/local/`, `assets/css/`）を全件突合した結果、以下の実態が判明した。

### A. 正常・高品質に保たれている資産
1. **車両モデル・内装・物理・入力・カメラ・サウンド・UIの完全性**:
   - JS 27ファイル、CSS 3ファイル、Three.js同梱 3ファイル、検証/統合ドキュメント 15ファイル、独立テストHTML 1ファイルが完全に揃っている。
   - 外部アセット（画像・音声・フォント・外部テクスチャ）は **0件** であり、すべてコードによるプロシージャル生成で完結している。
2. **Three.js 0.187.0 の同梱実態（重大な朗報）**:
   - `validation/KNOWN_ISSUES.md` §3 では「Three.js は IIFE 版同梱で、アドオン（Reflector / EffectComposer 等）は ES Modules でも使用」と記載されていたが、`libraries/local/three.min.js`（772,223 bytes）の実体末尾を検証したところ、`vendor-entry.js` をビルドした **完全自己完結 IIFE バンドル** であり、末尾で以下を両方グローバル定義していることを確認した。
     - `window.THREE = rf;`（Three.js r187本体）
     - `window.VHThreeExtras = { Reflector, EffectComposer, RenderPass, UnrealBloomPass, OutputPass };`
   - したがって **追加の Three.js アドオン取得やバンドラ再構築なしでも `190_scene.js` のブルーム・平面反射・描画基盤をそのままオフライン動作させられる**。
3. **24台車両スペック計算のヘッドレス正常性**:
   - Node.js v24.22.1 上で `000_core.js`, `100_car_data.js`, `105_cabins.js`, `106_surface.js`, `107_lamp_spec.js`, `110_voxelize.js`, `200_blocks.js`, `205_vehicle_specs.js` を読み込み検証した結果、全24台の物理スペック（出力・駆動方式・ギア比・`Cd`/`Cl`・ホイールベース・トレッド・タイヤコンパウンド・PI）がエラーなく算出されることを確認した。

### B. 実コードとアーカイブ内文書の乖離・欠落・統合上の注意点
1. **ショールーム HTML テンプレート（`template.html`）の不在**:
   - `190_scene.js`, `500_ui.js`, `900_main.js`, `117_homura_interior.js` は合計50個以上の特定 DOM ID（`#gl`, `#hud`, `#ui-root`, `#loader`, `#loadingText`, `#partCount`, `#stageLod`, `#carList`, `#carName`, `#swatches`, `#homuraBar`, `#cockpit`, `#drive` 等）およびセレクタ（`.spec-card`, `.finish-panel`, `.view-tools`, `dialog[open]` 等）の存在を前提としている。
   - しかしアーカイブ内にはその HTML 骨格ファイルが含まれていない（`validation/vehicle-test.html` は `190_scene.js` / `500_ui.js` を読み込まず、独自ビューアでモデル生成のみテストしている）。
   - **対応方針**: Phase 2（車両単独プレビュー）では、元資産を改変せず既存DOM契約と `00_showroom.css` / `10_drive.css` / `12_touch_drive.css` に適合するプレビュー用HTMLシェルを新規用意する。
2. **`240_drive.js` 内に残存する旧 P3 試作フックとテストコース座標のズレ**:
   - `240_drive.js` 60〜82行目・165〜176行目・213〜223行目には、過去の P3 試作実装向けフック（`VH.World`, `VH.P3.Chunks`, `P3_SPAWN_X = -3000, P3_SPAWN_Z = 1600`, `fog.density = .0009`, `camera.far = 900`）がハードコードされている。
   - このため、`VH.World` が未定義の状態で `VH.Drive.enter()` を呼ぶと、ワールドは `VH.TestTrack` にフォールバックするにもかかわらず、車両の初期スポーン位置は `buildVehicle(-3000, 1600, 0)`（TestTrack 端の境界付近、原点 `(0,0)` の路面ラボ・段差・ジャンプ台から約 3.4km 離れた地点）になってしまう。
   - **対応方針**: 元ファイル `VEHICLE_DRIVING_SYSTEM_ARCHIVE/source/driving/240_drive.js` は一切変更せず、Phase 2 プレビューおよび Phase 3 本番ワールドでは「外部アダプターまたは複製作業ファイル側」でスポーン位置とワールド切替を制御する。
3. **アーカイブ内ドキュメント間の軽微な記載不整合**:
   - `validation/EXTRACTION_REPORT.md`（§1.1, §2.1）には旧構成ファイル名（`110_car_models.js`, `112_body_shapes.js`, `135_interiors.js`, `223_gamepad.js` 等）が残存しているが、実在ファイル正典は `MANIFEST.md` および `SHA256SUMS.txt` の27 JSファイルである。
   - `integration/INTEGRATION_GUIDE.md` §1 では CSS パスを `source/shared-dependencies/00_showroom.css` と記載しているが、実パスは `assets/css/00_showroom.css`（`10_drive.css`, `12_touch_drive.css` も同様）。
   - `validation/FINAL_REPORT.md` §12 記載の ZIP SHA-256（`554cf177...`）は再パッケージ前の記録であり、今回受領した ZIP の実 SHA-256 は `27D9BD9D...` である（内部ファイル48件の SHA-256 は全件一致）。
   - `validation/vehicle-test.html` 135行目は `VH.CarNames[car.id]` を文字列とみなして連結しているため、オブジェクト `{name, kana, maker, provisional}` が `[object Object]` と表示される不具合がある（アーカイブ保全のため未修正、新ゲーム側では `VH.CarNames[car.id].name` を使用する）。
4. **カタログ名簿（24台）と `メインプロンプト.md` §6.10 表の差分**:
   - `メインプロンプト.md` §6.10 の #16 は `DUNE RAIDER`（バギー / RR）だったが、実資産 `100_car_data.js` の #16 は `homura`（**HOMURA RT-A** / `rotaryCoupe` / FR / 280PS / 1270kg / 専用高密度内装付き）となっている。`メインプロンプト.md` §6.0.0 の規定通り、`100_car_data.js` の実在24台（`homura` 含む）を正典として保護・維持する。
5. **物理 PI とカタログ PI の二系統存在**:
   - `100_car_data.js` の `car.pi`（例: `monster` = 986 / S2）と `205_vehicle_specs.js` の `computePI(spec)`（例: `monster` = 473）が異なっている（`205_vehicle_specs.js` 205行目に意図が明記されている）。イベントのクラス制限接続時はどちらを正とするか Phase 1 で設計統一が必要。
6. **ナンバープレート文字列の旧案残存**:
   - `120_parts_materials.js` 108行目に `'新都 500'` と旧東京案の名残がある（現行方針では GUNMA EMPIRE だが、元資産改変禁止方針に従い、変更要否は将来判断とする）。

---

## 1.3 Phase 0 の禁止事項遵守確認

- アーカイブ内ファイルの削除・簡略化・置換・コード編集：**未実施（完全保全）**
- ゲーム本体コードの記述：**未実施（Phase 0 監査のみ完了）**
