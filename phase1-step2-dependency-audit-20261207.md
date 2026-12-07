# 文書2 — 依存関係監査（2026-12-07）

実際のコードを読み取って作成。P2依存グラフ・P3依存グラフ・衝突・循環依存・隠れた依存を調査。

## 1. P2依存関係グラフ

```
000_core (VH/CONFIG/Math/State) ───────────────► 全モジュールの基盤
   │
100_car_data (Cars/CarShapes/Paints) ──► 205_vehicle_specs ──► 210_vehicle_physics
   │                                                          │
   ├─► 105_cabins ─► 106_surface ─► 110_voxelize (CarModels) ─► 120_parts_materials (CarParts/CarMaterials)
   │                                        │                            │
   │                                        └─► 125_headlights           └─► 130_wheels
   │                                        │
   ├─► 115_interiors ─► 116/117/118 (HOMURA内装)
   │
200_blocks (Blocks) ──► 215_test_track (World実装) ──► 210_vehicle_physics（コントラクト経由）
   │
190_scene (Scene: THREE/レンダルループ) ◄─ 900_main (Game)
   │
240_drive (Drive) ─► 210(物理)/220(入力)/222(タッチ)/225(音)/230(カメラ)/190(Scene内部)/215(TestTrack)/VH.World
   │
500_ui (VH.UI) ─► 190(Scene.select/resize)/240(Drive)/117(HomuraInterior)/130(Wheels)/140(DistanceDetail)
```

## 2. P3試作依存関係グラフ

```
000_core (P2基盤)
   │
500_core (CONFIG/State拡張) ──► 500_terrain ──► 500_mesh ──► 500_world
   │                          │
500_blocks (⚠VH.Blocks再定義) ─┘
   │
150_p3_world (VH.P3/VH.World) ─► 200_blocks (P2 Blocks使用)
   │
210_vehicle_physics + 100/110/120/130 (P2車両スタック) ◄─ 500_drive
   │
500_main ─► 全500系
500m_ui (独立、VH.P500UI)
```

## 3. 共通依存
- **P2とP3の共通基盤**：`000_core`（VH/CONFIG/Math/State）、`vendor/three.min.js`（THREE）。
- **P2物理スタック**（210物理＋100車両＋110/120/130車両モデル）はP2・P3両方で再利用。P3試作はP2の車両モデル構築パイプラインを流用（正しい再利用）。
- **物理コントラクト**（ground/contact/heightAt/blockAt/resetSpot）はP2物理↔Worldの共通境界。

## 4. 衝突箇所（重要度付き）

### 4.1 【高】`500_blocks.js` が `VH.Blocks` を再定義
- `200_blocks.js` と `500_blocks.js` が**両方** `VH.Blocks =` を定義。
- P2ビルドでは500_blocksを除外済み（衝突なし）。**P3試作ビルド**では両方が読み込まれ、後勝ちで `VH.Blocks` が500側に上書きされる。
- **影響度**：P3試作内でP2のBlocks定義が失われる可能性。P2ビルドは安全。

**実装前条件（Step 4・将来の実装条件）：**
1. **P2の `VH.Blocks` を破壊しない**：`200_blocks.js` の `VH.Blocks` は変更しない。P2ビルドは現状維持。
2. **P3側は独立名前空間を使用**：`500_blocks.js` を `VH.P500Blocks`（または `VH.P3.Blocks`）等の独立名前空間に分離。P2の `VH.Blocks` と競合しない。
3. **P3側でP2 Blocksを流用する選択肢**：P3試作がP2の `VH.Blocks`（200_blocks.js）を流用し、`500_blocks.js` の重複定義を廃止する案。ブロック定義が共通なら流用が望ましい。
4. **P2ビルドからP3試作を除外する仕組みを維持**：`build.py` の `P3_PROTOTYPE` 除外リストを維持。P2ビルドへの混入を防止。
5. **P2ビルドの変更前後差分を検証**：P3側を変更した後も、P2ビルド（27ファイル）のハッシュが公式版と一致することを確認。

**実装済み/未実装の区分：**
- **実装済み**：`build.py` の `P3_PROTOTYPE` 除外（P2ビルドへのP3試作混入防止）。
- **未実装（設計案）**：`VH.P500Blocks` 等の独立名前空間化、`500_blocks.js` の重複定義廃止。
- **設計指針**：新アーキテクチャではP3試作も `VH.Blocks` を共有（200_blocksを流用）か、別名前空間（`VH.P500Blocks`）を使う。

### 4.2 【中】`500_core.js` が `VH.CONFIG`/`VH.State` を拡張
- `Object.assign` で拡張（完全上書きではない）。P3試作ビルドではP2のCONFIG/Stateに500m設定が追加される。
- **影響度**：P3試作内でP2設定が変更される。P2ビルドは除外済みで安全。
- **設計指針**：新アーキテクチャではP3設定を別オブジェクト（`VH.P3_CONFIG`）か、モジュール毎の設定分离。

**実装前条件（Step 4・将来の実装条件）：**
1. **P2の `VH.CONFIG`/`VH.State` を破壊しない**：`000_core.js` の設定・状態は変更しない。P2ビルドは現状維持。
2. **P3側のCONFIGとStateをP2から分離**：`500_core.js` を `VH.P3_CONFIG` / `VH.P3_State`（または `VH.P3` 内に格納）へ分離。P2の `VH.CONFIG`/`VH.State` を `Object.assign` で拡張する現状を改める。
3. **P2ビルドからP3試作を除外する仕組みを維持**：`build.py` の `P3_PROTOTYPE` 除外リストを維持。P2ビルドへの混入防止。
4. **P2ビルドの変更前後差分を検証**：P3側を変更した後も、P2ビルド（27ファイル）のハッシュが公式版と一致することを確認。

**実装済み/未実装の区分：**
- **実装済み**：`build.py` の `P3_PROTOTYPE` 除外（P2ビルドへのP3試作混入防止）。
- **未実装（設計案）**：`VH.P3_CONFIG`/`VH.P3_State` への分離、`500_core.js` の `Object.assign` 拡張の廃止。

### 4.3 【低】`150_p3_world.js` が `VH.World` を定義
- P2側には `VH.World` 定義が無い（衝突なし）。P2ビルドでは除外済み。将来P2側で `VH.World` を使う場合は名前衝突の可能性。

## 5. 循環依存
- **【中】190_scene ↔ 240_drive の双方向依存**：
  - `190_scene.draw()` が `VH.Drive.frame(dt,camera)` / `VH.Drive.postModel(dt)` を呼出。
  - `240_drive.frame()` が `VH.Scene.internals` / `VH.Scene.camera` / `VH.Scene.bloom` / `VH.Scene.resize()` を直接参照。
  - 运行時順序（Drive未開始時はframe呼出なし）で成立しているが、循環依存。
- **解消案**：DriveがSceneへ通知するインターフェース（コールバック/イベント）を導入し、Drive→Sceneの直接内部参照を減らす。またはSceneがDriveに渲染委譲のみし、DriveがScene内部を参照しない設計に。

## 6. 隠れた依存関係（重要度付き）

### 6.1 【中】240_drive が Scene 内部状態を直接参照
- `VH.Scene.internals`、`VH.Scene.camera`、`VH.Scene.bloom.threshold`、`VH.Scene.resize()` を直接操作。
- Sceneの内部実装変更がDriveを壊す恐れ。**設計指針**：Sceneが公開するカメラ/レンダラーアクセスAPIで間接化。

### 6.2 【中】UI（VH.UI）が複数モジュールの内部を直接呼出
- `VH.Scene.select/resize`、`VH.HomuraInterior.syncDoorsToggle/bindUI`、`VH.Wheels.install`、`VH.Drive.enter` を直接呼出。
- 公开API経由ではあるが、UIがオブジェクトの内部を直接変更（`s.paint`等State直接書き換え）。**設計指針**：State変更は各モジュールの公開セッター経由に。

### 6.3 【低】初期化順序への依存
- `VH.UI.init()` が `VH.Cars`（100）を前提。`VH.Scene.select()` が車両モデル構築スタック（110/120/130）を前提。`VH.Game.start()` の順序（UI→Scene→select）が固定。
- ファイル読み込み順（000→…→900）が定義順に依存。ビルドがソート順で結合しているため、ファイル名（数値プレフィックス）が初期化順序を決定。

### 6.4 【低】非同期完了順への依存
- `VH.Scene.select()` はasync（モデル構築）。`VH.Drive.enter()` も非同期要素。`await` で順序制御しているが、完了待ちのタイムアウト依存。

### 6.5 【情報】物理は特定地形実装に依存しない（良好）
- `210_vehicle_physics` は `world.ground/contact/resetSpot` のみ使用し、特定地形（TestTrack/P3/500m）に依存しない。**コントラクト経由の分離が既に成立**。

### 6.6 【情報】車両モデル↔物理ボディ結合
- 物理（210）の `cgLocal`（CG高さ）と `modelPosition()`（model root = CG − R·cgLocal）で結合。
- `240_drive` が補間された物理姿勢を `m.root.position/quaternion` に反映。ホイールは `wheelPose`＋サスペンション/操舵/回転で更新。

## 7. 問題集計
| 重要度 | 問題 | 箇所 |
|---|---|---|
| 高 | VH.Blocks 再定義衝突 | 500_blocks vs 200_blocks |
| 中 | VH.CONFIG/State 拡張競合 | 500_core vs 000_core |
| 中 | Scene↔Drive 循環依存 | 190 ↔ 240 |
| 中 | Drive が Scene 内部を直接参照 | 240_drive |
| 中 | UI が複数モジュール内部を直接操作 | 500_ui(VH.UI) |
| 低 | 初期化順序がファイル名順に依存 | 全P2 |
| 低 | 非同期完了順依存 | 190/240 |
| 情報 | 物理は地形実装非依存（良好） | 210 |
| 情報 | 車両モデル↔物理結合はcgLocal経由（良好） | 210/240 |
