# 3. 車両システム依存関係図・初期化順序（Vehicle System Dependency Map）

アーカイブ全27 JavaScriptファイルの実効コード（コメント除去）解析に基づく依存関係および初期化順序の監査結果。

---

## 3.1 モジュール依存関係図（実コード検証済み）

```mermaid
flowchart TD
    THREE["libraries/local/three.min.js<br/>(window.THREE + window.VHThreeExtras)"]
    CORE["000_core.js<br/>VH.CONFIG, VH.Math, VH.State"]

    CAR_DATA["100_car_data.js<br/>VH.Cars, CarNames, CarShapes, Paints, Wheel*"]
    CABINS["105_cabins.js<br/>VH.Cabins"]
    SURFACE["106_surface.js<br/>VH.VehicleGeometry"]
    LAMP["107_lamp_spec.js<br/>VH.LampSpec"]
    VOX["110_voxelize.js<br/>VH.CarModels"]

    INT["115_interiors.js<br/>VH.Interiors"]
    H_MAT["116_homura_interior_materials.js<br/>VH.HomuraInteriorMaterials, HomuraVoxel"]
    H_INT["117_homura_interior.js<br/>VH.HomuraInterior"]
    H_LOD["118_homura_interior_lod.js<br/>VH.HomuraInteriorLOD"]

    PARTS["120_parts_materials.js<br/>VH.CarMaterials, VH.CarParts"]
    HEAD["125_headlights.js<br/>VH.Headlights"]
    WHEELS["130_wheels.js<br/>VH.Wheels"]
    DIST["140_distance_detail.js<br/>VH.DistanceDetail"]
    SCENE["190_scene.js<br/>VH.Scene (Showroom Renderer/Composer/Bloom)"]

    BLOCKS["200_blocks.js<br/>VH.Blocks"]
    SPECS["205_vehicle_specs.js<br/>VH.VehicleSpecs"]
    PHYS["210_vehicle_physics.js<br/>VH.Physics"]
    TRACK["215_test_track.js<br/>VH.TestTrack (P2 World Contract Impl)"]

    INPUT["220_input.js<br/>VH.Input, VH.Rewind"]
    TOUCH["222_touch_controls.js<br/>VH.TouchControls"]
    SOUND["225_engine_sound.js<br/>VH.EngineSound"]
    CAM["230_chase_camera.js<br/>VH.ChaseCamera"]
    SFX["245_surface_fx.js<br/>VH.SurfaceFX"]
    DRIVE["240_drive.js<br/>VH.Drive (Orchestrator)"]

    UI["500_ui.js<br/>VH.UI"]
    MAIN["900_main.js<br/>VH.Game.start()"]

    CORE --> CAR_DATA
    THREE --> CABINS
    CABINS --> SURFACE
    VOX <--> SURFACE
    SURFACE --> LAMP
    CABINS --> LAMP
    CAR_DATA --> VOX
    LAMP --> VOX
    SURFACE --> VOX

    CABINS --> INT
    H_MAT --> H_INT
    H_INT <--> H_LOD
    INT --> H_INT

    VOX --> PARTS
    CABINS --> PARTS
    SURFACE --> PARTS
    INT --> PARTS
    HEAD --> PARTS
    PARTS --> WHEELS
    VOX --> HEAD
    LAMP --> HEAD
    H_LOD --> DIST
    DIST --> WHEELS

    BLOCKS --> SPECS
    CAR_DATA --> SPECS
    SURFACE --> SPECS
    BLOCKS --> PHYS
    SPECS --> PHYS
    BLOCKS --> TRACK

    INPUT <--> TOUCH
    DRIVE --> TOUCH
    PHYS --> DRIVE
    TRACK --> DRIVE
    INPUT --> DRIVE
    CAM --> DRIVE
    SOUND --> DRIVE
    SFX --> DRIVE
    SCENE --> DRIVE
    UI --> DRIVE

    THREE --> SCENE
    CAR_DATA --> SCENE
    PARTS --> SCENE
    VOX --> SCENE
    WHEELS --> SCENE
    HEAD --> SCENE
    DIST --> SCENE
    H_INT --> SCENE
    H_LOD --> SCENE
    DRIVE --> SCENE
    UI --> SCENE

    SCENE --> UI
    CAR_DATA --> UI
    WHEELS --> UI
    DIST --> UI
    DRIVE --> UI
    H_INT --> UI

    SCENE --> MAIN
    UI --> MAIN
```

---

## 3.2 実コードに基づく読み込み・初期化順序

ファイル名の先頭番号昇順で読み込む設計（IIFEで名前空間 `VH` に順次登録）。なお、読み込み時（パース・即時実行フェーズ）と実行開始時（`VH.Game.start()` 後）で依存が解決される順序に注意が必要である。

### 読み込み順序（28スクリプト：ライブラリ1 + ソース27）
1. `libraries/local/three.min.js` → `window.THREE`, `window.VHThreeExtras` を定義（**必須最優先**）
2. `000_core.js` → `const VH = {}`, `VH.CONFIG`, `VH.Math`, `VH.State` を定義
3. `100_car_data.js` → `VH.Cars` (24台), `VH.CarNames`, `VH.CarShapes` 等を構築（即時実行）
4. `105_cabins.js` → `VH.Cabins`
5. `106_surface.js` → `VH.VehicleGeometry`（※呼び出し時に `VH.Cabins`, `VH.CarModels` を参照）
6. `107_lamp_spec.js` → `VH.LampSpec`
7. `110_voxelize.js` → `VH.CarModels`
8. `115_interiors.js` → `VH.Interiors`
9. `116_homura_interior_materials.js` → `VH.HomuraInteriorMaterials`, `VH.HomuraVoxel`（即時 `LINEAR` LUT生成）
10. `117_homura_interior.js` → `VH.HomuraInterior`
11. `118_homura_interior_lod.js` → `VH.HomuraInteriorLOD`
12. `120_parts_materials.js` → `VH.CarMaterials`, `VH.CarParts`（即時共有 `boxGeo` / `cylinderGeo` 生成）
13. `125_headlights.js` → `VH.Headlights`
14. `130_wheels.js` → `VH.Wheels`
15. `140_distance_detail.js` → `VH.DistanceDetail`（即時 `tmpCenter = new THREE.Vector3()` 生成）
16. `190_scene.js` → `VH.Scene`（即時 `neutral` マテリアル・`v3` 生成）
17. `200_blocks.js` → `VH.Blocks`
18. `205_vehicle_specs.js` → `VH.VehicleSpecs`
19. `210_vehicle_physics.js` → `VH.Physics`（即時 `K_PEAK`, `A_PEAK` 数値探索・スクラッチベクトル生成）
20. `215_test_track.js` → `VH.TestTrack`
21. `220_input.js` → `VH.Input`, `VH.Rewind`
22. `222_touch_controls.js` → `VH.TouchControls`
23. `225_engine_sound.js` → `VH.EngineSound`
24. `230_chase_camera.js` → `VH.ChaseCamera`
25. `240_drive.js` → `VH.Drive`（即時 `VH.State`, `VH.Physics.FIXED_DT` 読み取り・`keyup`/`blur` リスナー登録）
26. `245_surface_fx.js` → `VH.SurfaceFX`
27. `500_ui.js` → `VH.UI`（即時 `const s = VH.State` 取得）
28. `900_main.js` → `VH.Game` 定義後、即座に `VH.Game.start()` 実行

> ⚠️ **注意**:
> - `240_drive.js` はトップレベル IIFE 評価時に `VH.Physics.FIXED_DT` を参照するため、必ず `210_vehicle_physics.js` より後に読み込む必要がある。
> - `117_homura_interior.js` は評価時に `VH.HomuraVoxel` と `VH.HomuraInteriorMaterials` を分割代入するため、必ず `116_homura_interior_materials.js` より後に読み込む必要がある。
> - `900_main.js` はスクリプトロード末尾で自動起動 (`VH.Game.start()`) するため、新ゲームでは `900_main.js` の代わりに新ゲームの起動シーケンスを配置する。

---

## 3.3 ワールド・物理・描画の境界コントラクト

### 1. 車両物理 ↔ ワールドコントラクト（`210_vehicle_physics.js`）
物理エンジン（`VH.Physics.Vehicle`）は描画・DOM・ワールド実装詳細に依存せず、渡された `world` オブジェクトの以下の関数のみを呼び出す。

| メソッド | 呼び出し元（物理/カメラ） | 入力引数 | 必須戻り値・仕様 |
|---|---|---|---|
| `ground(x, z, yMax)` | `place()`, `step()` サスペンションレイ | `x, z`: ワールド座標(m), `yMax`: 任意（上空の橋や高架を除外するための上限Y） | `{ h, nx, ny, nz, block }` (`h`: 路面高さm, `(nx,ny,nz)`: 単位法線, `block`: `VH.Blocks` ID) |
| `contact(x, y, z, groundRef)` | `collide()`, `ChaseCamera.Rig.update()` | `x, y, z`: サンプル点/カメラ座標, `groundRef`: 車輪平均地面高 (カメラ時は `-1e9`) | `null` または `{ depth, nx, ny, nz }` (めり込み量m + 押し出し法線) |
| `heightAt(x, z, yMax)` | `ChaseCamera.Rig.update()` | `x, z, yMax` | 数値（地形高さm。カメラ地下潜り防止に使用） |
| `resetSpot(x, z, heading)` | `vehicle.reset()` (`R`キー) | 現在位置・方位 (rad, 北=-Z=0) | `{ x, z, heading }`（未実装時は現在位置維持フォールバック） |

### 2. 環境・DOM・外部API依存（ヘッドレス / ブラウザ分離状況）

| グループ | ファイル | DOM / WebGL / Browser 依存 | Nodeヘッドレス可否 |
|---|---|---|---|
| **完全純粋（JS/Mathのみ）** | `000_core`, `100_car_data`, `200_blocks`, `205_vehicle_specs`, `118_homura_interior_lod` | なし | **可** |
| **THREE Math のみ（DOM不要）** | `105_cabins`, `106_surface`, `107_lamp_spec`, `210_vehicle_physics`, `215_test_track`(createWorld), `230_chase_camera` | `THREE.Vector3` / `Quaternion` / `MathUtils` のみ | **可** |
| **THREE Geometry生成（Canvas任意）** | `110_voxelize`, `115_interiors`, `116_homura_*`, `117_homura_interior`, `120_parts_materials`, `125_headlights`, `130_wheels`, `140_distance_detail` | `120` のナンバープレートと `117` のメーター文字盤/`bindUI` のみ `document` 確認付き使用（`117` は `typeof document !== 'undefined'` ガード有、`120` の `plate()` はガードなし） | ほぼ可（`plate()` 要モック） |
| **ブラウザ / WebAudio / DOM 必須** | `190_scene`, `220_input`, `222_touch_controls`, `225_engine_sound`, `240_drive`, `245_surface_fx`, `500_ui`, `900_main` | Canvas, WebGL2, WebAudio, DOM ID群, `localStorage`, `navigator.getGamepads` | ブラウザ実行必須（`220` のみモック可） |

### 3. 車両データ ↔ UI / 描画間の結合箇所（アダプター設計時の注意点）
- `190_scene.js` は `document.getElementById('partCount')`, `#loader`, `#stageLod` を直接更新する。
- `240_drive.js` は `VH.World` / `VH.P3.Chunks` が存在するかを分岐チェックし、かつ `buildVehicle(-3000, 1600, 0)` と `P3_SPAWN_X=-3000, P3_SPAWN_Z=1600` をハードコードしている。
- `240_drive.js` は `VH.Scene.internals` (`scene`, `platform`, `floor`, `contact`, `keyLight`) と `VH.Scene.bloom` に直接アクセスしてショールームと運転モードを切り替えている。
- `117_homura_interior.js` は `VH.State.cockpit` と `VH.Scene.resize()`（`vw>1080 && vh>540` のフラスタムオフセット解除）を連携させている。
