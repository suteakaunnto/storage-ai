# Phase 0 作業報告・作業記録（Work Record）

**プロジェクト**: VOXEL HORIZON JAPAN
**対象工程**: Phase 0（保全と監査）
**実施日**: 2026-12-15

---

## 1. 作業報告

初期指示書 §2・§5・§7・§9 に従い、コード変更を一切行わずに以下を完了した。

1. ワークスペース（`c:\Users\Owner\Downloads\VOXEL_HORIZON_ANTIGRAVITY`）が空状態であることを確認。
2. 初期提供ファイル `VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip` および `メインプロンプト.md` を `backups/initial/` へ保全。
3. ZIP の SHA-256 を算出し、アーカイブ構造（空フォルダ5つ含む73エントリ、実ファイル49件）を完全保持したまま `VEHICLE_DRIVING_SYSTEM_ARCHIVE/` へ展開。
4. アーカイブ同梱の `SHA256SUMS.txt` と全48ファイルを照合し、48/48件完全一致を確認。
5. アーカイブ内のドキュメント（15件）・独立テストHTML（1件）・JavaScript（27件）・CSS（3件）・ローカルThree.jsバンドル（3件）をすべて精読・静的解析し、実コードベースのモジュール依存関係・DOM依存・初期化順序・`three.min.js` の実体内容を監査。
6. Node.js 上で 24台の車両カタログ（`100_car_data.js`）と `VH.VehicleSpecs`（`205_vehicle_specs.js`）を非改変・メモリ上実行で監査し、24台すべての計算パラメータを確認。
7. `メインプロンプト.md`（2026-12-14 現行方針＋全15章＋付録）と初期指示書を照合し、必須・推奨・将来拡張の仕様分類、技術選定案、実装リスク一覧、Phase 1以降の実行計画を作成して `docs/phase0/` へ保存。

---

## 2. 変更（新規作成）ファイル一覧と理由

※ Phase 0 方針に従い、既存プログラムコードの変更は **0件**。新規作成ファイルは初期保全バックアップと監査記録文書のみ。

| ファイルパス | 種別 | 理由 |
|---|---|---|
| `backups/initial/VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip` | 原本バックアップ | 提供ZIPの完全性保全 |
| `backups/initial/メインプロンプト.md` | 原本バックアップ | 提供プロンプト仕様の保存 |
| `backups/initial/SHA256_RECORDS.txt` | ハッシュ台帳 | 元ZIP・バックアップ・展開全49ファイルのSHA-256記録 |
| `VEHICLE_DRIVING_SYSTEM_ARCHIVE/*` (49ファイル) | 展開済み原本（読取専用） | ZIPディレクトリ構造を保った監査対象展開 |
| `docs/phase0/00_PHASE0_WORK_REPORT.md` | 作業記録 | 初期指示書 §7 に基づく Phase 0 記録 |
| `docs/phase0/01_INITIAL_FILE_AUDIT_REPORT.md` | Phase 0 成果物 1 | 初期ファイル監査報告 |
| `docs/phase0/02_VEHICLE_ASSET_INVENTORY.md` | Phase 0 成果物 2 | 車両資産一覧（24台＋全モジュール） |
| `docs/phase0/03_VEHICLE_DEPENDENCY_MAP.md` | Phase 0 成果物 3 | 車両システム依存関係図・初期化順序 |
| `docs/phase0/04_MAIN_PROMPT_SPEC_CATALOG.md` | Phase 0 成果物 4 | メインプロンプト仕様一覧（必須/推奨/将来拡張） |
| `docs/phase0/05_TECH_SELECTION_PROPOSAL.md` | Phase 0 成果物 5 | 技術選定案（8観点評価） |
| `docs/phase0/06_IMPLEMENTATION_RISKS.md` | Phase 0 成果物 6 | 実装リスク一覧 |
| `docs/phase0/07_EXECUTION_PLAN_PHASE1_ONWARD.md` | Phase 0 成果物 7 | Phase 1以降の実行計画 |

---

## 3. 検証・テスト結果（Phase 0 実施分のみ）

| 実施チェック | 実行環境 / コマンド | 結果 | スコープ・注記 |
|---|---|---|---|
| 初期ZIP SHA-256照合 | PowerShell `Get-FileHash` / Python `hashlib` | **PASS** | 原本ZIPとバックアップZIPが `27D9BD9D43EC487D50195DA61CA91081E97FC32146DA978821A8067D2F123B93` で完全一致 |
| 展開ファイル完全性照合 | Python vs `SHA256SUMS.txt` | **PASS** | 記載48ファイル中 **48 OK / 0 FAIL** |
| `three.min.js` バンドル実体確認 | Python 内容検査 | **PASS** | 末尾にて `window.THREE` と `window.VHThreeExtras`（`Reflector`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`）定義を確認 |
| 24台車両スペック算出監査 | Node.js `v24.22.1` (`vm` 読込・非改変) | **PASS** | 24台すべて `VH.VehicleSpecs.get(car)` が例外なく算出完了（`Cd`, `Cl`, `PI`, 軸距, トレッド確認） |
| JS静的依存・DOM ID解析 | Python 正規表現・コメント除去スキャン | **PASS** | 全27ファイルの `VH.*` 定義/参照および約50個の前提DOM IDを特定 |
| ブラウザ描画 / 実走 / タッチ操作 | **未実施** | **NOT RUN** | Phase 0 は監査専用でありコード実行・ブラウザ起動対象外（Phase 2・5で実施予定） |

---

## 4. 未解決問題・ユーザー確認推奨事項（Phase 1着手前）

Phase 0 監査により、推測で勝手に補完すべきではない仕様判断点・ギャップを以下の通り抽出した。

1. **開発スコープの優先確認（1km×1km vs 12km×12km・40,000行要件）**:
   - 初期指示書は「まず1km×1km程度の高品質なワールド」「長期的に開発・拡張できる構成」「ボクセル方式を強制しない」と明記している一方、`メインプロンプト.md` には「12km×12km」「主要道路40本・160km以上」「自作コード40,000行以上」「単一HTML結合」等の要件が記載されている。
   - **提案選択肢**: Phase 3 ではまず **1km×1km 高密度ワールド** を完成させ（設計は12km拡張可能なモジュール構造＋単一HTML出力も維持）、1km版の品質・走行検証完了後に 12km 拡張および40,000行規模へ進めるか判断する（水増し禁止）。この段階的解釈でよいか確認したい。
2. **ワールド表現方式の承認**:
   - 車両は既存の高精細ボクセルモデル（`VH.CarModels` + `VH.HomuraInterior`）をそのまま維持しつつ、ワールド側は **ハイブリッド方式（滑らかな連続ハイトフィールド地形 + 滑らかな連続スプライン道路メッシュ + ボクセル調建物/木/構造物）** と **純粋1m立方体ボクセルメッシュ地形** のどちらを採用すべきか。走行安定性と REDMAGIC Astra 等のモバイル性能の観点からはハイブリッド方式を推奨する。
3. **`240_drive.js` の扱い（旧P3フックとスポーン座標）**:
   - アーカイブ内の `240_drive.js` には旧P3向けハードコード（`P3_SPAWN_X=-3000, P3_SPAWN_Z=1600`, `VH.P3.Chunks`）が混入している。元資産保護のため `VEHICLE_DRIVING_SYSTEM_ARCHIVE/` 内は変更せず、作業用複製または外部アダプター側でこれらをクリーンに差し替えてよいか確認したい。
4. **PI（性能指数）2系統の扱い**:
   - カタログ側の簡易PI（`100_car_data.js`、`monster=986`）と物理エンジンの厳密PI（`205_vehicle_specs.js`、`monster=473`）が存在する。新ゲームのクラス制限・表示にどちらを正として用いるか（推奨：車両カード表示の整合か、実走行性能準拠の `VehicleSpecs.pi` 採用かを明示決定）。
5. **ナンバープレート表記（`'新都 500'`）**:
   - `120_parts_materials.js` 108行目に旧東京案の名残 `'新都 500'` がある。Phase 1〜3では元資産保護のため維持し、P6（名称確定フェーズ）または承認後に `'群馬 500'` 等へ変更するか判断する。

---

## 5. スクリーンショット

- Phase 0（コード変更禁止・監査専用フェーズ）のため未取得。

---

## 6. SHA-256 記録

- アップロード原本 `VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip`:
  `27D9BD9D43EC487D50195DA61CA91081E97FC32146DA978821A8067D2F123B93`
- バックアップ `backups/initial/VEHICLE_DRIVING_SYSTEM_ARCHIVE.zip`:
  `27D9BD9D43EC487D50195DA61CA91081E97FC32146DA978821A8067D2F123B93`
- 展開済み全49ファイルおよび `backups/initial/メインプロンプト.md` の個別ハッシュは `backups/initial/SHA256_RECORDS.txt` に全件記録済み。

---

## 7. 次の工程

- **次の工程**: **Phase 1：基本設計**
- Phase 0 の監査結果および上記「4. 未解決問題・ユーザー確認推奨事項」に対するユーザーの承認・判断を受けた上で、Phase 1 の設計書作成（`docs/phase1/`）へ移行する。
