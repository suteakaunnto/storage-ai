# 文書3 — モジュール境界設計（2026-12-07）

現行実装に基づき、10モジュール（Vehicle/Physics/Input/Camera/Track/World/Chunk/Rendering/UI/Save）の責務設計。無理に当てはめず実装に合わせた調整。

## 1. 依存ルール（全モジュールに適用）

| ルール | 内容 | 現状判定 |
|---|---|---|
| Vehicle≠World内部 | VehicleはWorld内部データを直接参照しない | ✅ 物理がコントラクト経由で分離済み |
| Physics≠Rendering | 物理はThree.js描画を参照しない | ✅ 210はTHREE不使用 |
| Input≠Physics内部 | Inputが物理内部変数を直接変更しない | ✅ Input→`v.input`オブジェクト経由 |
| Camera≠World構造変更 | CameraがWorldの地形/構造を変更しない | ✅ 230はWorld.heightAt等読み取りのみ |
| Track≠Vehicle内部 | TrackがVehicle内部（cgLocal等）を直接操作しない | ✅ チャンク生成は地形のみ |
| World≠P2物理改造 | Worldは物理エンジン改造なしで差し替え可能 | ✅ WorldFactory機構で差し替え可能 |
| Chunk≠UI | Chunk管理がUIと直接通信しない | ✅ 現状Chunkは500系（隔離） |
| Rendering≠Physics | Renderingが物理の計算を直接しない | ⚠ 現状は物理姿勢を描画へ反映（240経由） |
| UIは公開API使用 | UIは各モジュールの公開API経由で操作 | ⚠ 一部State直接書き換え（要改善） |
| Save≠内部オブジェクト丸保存 | Saveは内部オブジェクトを丸保存しない | ✅ localStorageは明示的設定のみ |
| 循環依存禁止 | モジュール間循環依存なし | ⚠ Scene↔Drive循環（要解消） |

## 2. 10モジュール責務設計

### 2.1 Vehicle（車両モデル）
- **担当ファイル**：100_car_data, 105_cabins, 106_surface, 110_voxelize, 115_interiors, 116-118_homura, 120_parts_materials, 125_headlights, 130_wheels, 205_vehicle_specs。
- **責務**：24台の車両形状・内装・部品・性能データの定義。VOXEL化メッシュ構築。物理用spec生成。
- **公開API**：`VH.Cars`, `VH.CarShapes`, `VH.Paints`, `VH.WheelNames/WheelColors`, `VH.Cabins`, `VH.VehicleGeometry`, `VH.LampSpec`, `VH.CarModels`, `VH.Interiors`, `VH.CarMaterials`, `VH.CarParts`, `VH.Wheels`, `VH.VehicleSpecs`。
- **出力**：物理Vehicle仕様spec + 描画用THREE.Group。
- **禁止**：World地形データへのアクセス。物理計算の実行（専門はPhysics）。

### 2.2 Physics（物理エンジン）
- **担当ファイル**：210_vehicle_physics.js。
- **責務**：剛体・レイキャストサスペンション・Pacejkaタイヤ・駆動系・アシスト・ボクセル衝突。車両の運動計算。
- **公開API**：`VH.Physics.Vehicle(spec, world)`, `place/step/reset/modelPosition/getTelemetry`, 各wheel属性。
- **入力**：`v.input`（VH.Input経由）＋`world`コントラクト（ground/contact/heightAt/resetSpot）。
- **出力**：`pos/quat/heading/cgLocal/wheels[]/telemetry`。
- **禁止**：THREE描画。特定World実装への依存（コントラクト経由で切り離す）。**地形生成のため本エンジンを改造禁止。**

### 2.3 Input（入力）
- **担当ファイル**：220_input.js, 222_touch_controls.js。
- **責務**：キーボード/ゲームパッド/タッチ入力の取得。入力フィルタリング（平滑化）。入力状態の保持。
- **公開API**：`VH.Input.attach/detach/update/reset`, `VH.Rewind`, `VH.TouchControls.attach/detach/read`。
- **入力**：DOMイベント。
- **出力**：`v.input`オブジェクト（スティック/ブレーキ/クラッチ/逆転/ライト）。
- **禁止**：物理内部変数（velocity/quaternion等）への直接アクセス。

### 2.4 Camera（カメラ）
- **担当ファイル**：230_chase_camera.js。
- **責務**：チェイス/ファーチェイス/バンパーカメラの配置と更新。速度・旋回に応じた追従。
- **公開API**：`VH.ChaseCamera.rig`, `rig.update(camera, v, world, dt, mode, renderPose)`。
- **入力**：物理車両状態＋World高さ情報＋レンダリングカメラ。
- **出力**：THREE.Cameraの位置/向き。
- **禁止**：World構造の変更。Vehicle内部の直接変更。

### 2.5 Track（テストコース）
- **担当ファイル**：215_test_track.js（P2テストコース）。
- **責務**：物理検証用の最小World実装（平坦面＋パッチ＋段差＋ジャンプ＋壁）。**サーキット（A）に相当。**
- **公開API**：`VH.TestTrack.createWorld()`, `buildScene(world)`。
- **出力**：コントラクトオブジェクト（ground/contact/heightAt/blockAt/resetSpot）＋THREE.Group。
- **P2では保持**：テストコースは物理検証のため維持。**将来は独立サーキット（A）として残し、オープンワールド道路（B）と並存。**

### 2.6 World（オープンワールド）
- **担当ファイル**：150_p3_world.js（P3試作）＋将来のP3正式版。
- **責務**：GUNMA EMPIREオープンワールドの地形・道路・環境を決定的に生成。物理コントラクトを満たす実装。**オープンワールド道路（B）に相当。**
- **公開API**：`VH.World.createWorld()`, `buildScene(world, center)`。コントラクト関数（ground/contact/heightAt/blockAt/resetSpot）。
- **入力**：座標＋チャンク管理。
- **出力**：コントラクトオブジェクト＋地形メッシュ。
- **禁止**：P2物理エンジンの改造。Vehicle/UIへの直接依存。**実装は現在禁止（設計のみ）。**

### 2.7 Chunk（チャンク管理）
- **担当ファイル**：500_mesh.js（P3試作のChunkManager）＋将来のP3正式版。
- **責務**：12km×12kmワールドの64mチャンク単位での管理。生成キュー・破棄・LOD・キャッシュ。Workerでの非同期生成。
- **公開API**：`VH.P500Mesh.ChunkManager`（将来は`VH.Chunk`）。
- **入力**：座標＋地形生成要求。
- **出力**：チャンクメッシュデータ。
- **禁止**：UIとの直接通信。物理計算の実行。**実装は現在禁止（設計のみ、後述文書6参照）。**

### 2.8 Rendering（描画）
- **担当ファイル**：190_scene.js（P2）＋500_mesh.js/500_world.js（P3試作）。
- **責務**：Three.jsのシーン/レンダラー/ライティング/エンバリューメント/描画ループ。地形・車両・UIの描画。
- **公開API**：`VH.Scene.init/select/draw/resize/camera/renderer/internals`。
- **入力**：物理姿勢＋地形メッシュ＋UI状態。
- **出力**：画面描画。
- **禁止**：物理計算の実行。**World内部の変更（描画は読み取りのみ）。**

### 2.9 UI（ユーザーインターフェース）
- **担当ファイル**：500_ui.js（VH.UI）＋将来のP3 UI。
- **責務**：ショールームUI・車両選択・車両カスタマイズ表示・試走開始。設定保存の呼び出し。
- **公開API**：`VH.UI.init/toast/save/load/update/updateCard/updatePaint/fail`。
- **入力**：DOMイベント＋各モジュールの状態。
- **出力**：DOM表示。
- **禁止**：各モジュール内部の直接変更（公開API経由に限定）。Save実装は別モジュール委譲。

### 2.10 Save（保存）
- **担当ファイル**：現行は500_ui.js（VH.UI内）＋222_touch_controls.js。**将来独立化。**
- **責務**：設定・選択車両・ベストタイム等の永続化。バージョン管理・移行・破損復旧。
- **公開API**：**【実装禁止・設計のみ】** 将来`VH.Save.load/save/migrate/clear`。
- **入力**：保存対象データ（明示的キー）。
- **出力**：localStorage/IndexedDB。
- **禁止**：内部オブジェクトの丸保存。**実装は現在禁止、詳細は文書8参照。**

## 3. World接続点（P2→P3移行の接点）

### 3.1 World差し替え機構（既存・実装済み）
- `240_drive.js` の `WorldFactory = (VH.World && VH.World.createWorld) ? VH.World : VH.TestTrack` で、P2テストコース ↔ P3 GUNMA EMPIRE を物理コントラクト経由で差し替え可能。
- **物理エンジン・カメラ・UI・入力は変更なし。**
- この機構は「壊さず段階移行」の基盤として最重要。

**実装前条件（Step 4・Step 3監査の未確認事項を整理）：**
> **重要：`st.world`の変更 / `st.track`の再生成 / `scene.remove()` / Geometry/Materialの`dispose()` は別々の処理として扱う。混同しない。**

| 処理 | 対象 | 責務 | 現状 | 実装前条件 |
|---|---|---|---|---|
| `st.world`の変更 | コントラクトオブジェクト | Worldの実体（ground/contact等） | enter時のみ設定（240:61）、走行中は固定 | 走行中に`st.world`を切り替えない。切り替えはenter/exitで行う |
| `st.track`の再生成 | 地形メッシュGroup | 描画用メッシュ | 240:215-221で`_terrainDirty`で0.5sごとに再生成 | 再生成時は古いtrackを先に除去 |
| `scene.remove(st.track)` | シーングラフ | 描画対象から外す | 240:98, 219で実施 | 除去後のメモリ解放は別処理 |
| `geometry.dispose()`/`material.dispose()` | GPUリソース | メモリ解放 | **240_driveでは確認できない**（THREEのGC依存） | 明示的disposeを実装（P3試作500_mesh:222/235/254で実装済みの流用） |

**実装前条件（設計要件）：**
1. **`createWorld()`実行時例外時の復旧方針**：現状は存在チェックのみ（240:60）。実行時例外時は**未確認**。実装時は`createWorld()`を`try/catch`で囲み、失敗時はTestTrackフォールバック（`VH.TestTrack.createWorld()`）を確定。
2. **TestTrackへの安全なフォールバック条件**：`VH.World.createWorld()`が未定義 or 実行時失敗時に、`st.world`をTestTrackのコントラクトに置換。車両・物理・Sceneの不整合を避ける（物理はコントラクト経由のため、コントラクト形状が同一なら不整合なし）。
3. **World初期化失敗時の車両・物理・Scene不整合防止条件**：コントラクト形状（ground/contact/resetSpotの引数・戻り値）をTestTrackと同一にすること。物理はコントラクト経由なので、形状一致で不整合なし。
4. **古いWorld破棄時の明示的dispose**：`scene.remove()`に加え、`geometry.dispose()`/`material.dispose()`を明示実行（P3試作のdispose処理を流用）。
5. **Scene除去とメモリ解放の責務分担**：Sceneはシーングラフ除去（`scene.remove`）を担当。メモリ解放（`dispose`）はWorld/Chunk側が担当。
6. **二重破棄防止**：`if (st.track.parent)`チェック（240:98）で防止。`dispose()`も二重呼び出し防止。
7. **初期化途中失敗時のロールバック**：`createWorld()`/`buildScene()`失敗時は、既存のTestTrack状態に戻す。部分生成されたGeometryは`dispose()`でクリーンアップ。

**実装済み/未実装の区分：**
- **実装済み**：WorldFactoryの存在チェック（240:60）、`if (!st.world)`/`if (!st.track)`の二重初期化防止（240:61,66）、`buildScene`の`try/catch`で旧track保持（240:221）、`scene.remove`（240:98,219）、TestTrackフォールバック（未定義時）。
- **未実装/未確認**：`createWorld()`実行時例外時のTestTrackフォールバック、`geometry/material.dispose()`の明示的解放（240_drive）、部分生成Geometryのクリーンアップ、`DISPOSING/DISPOSED`明示状態。

### 3.2 接続点リスト
| 接点 | P2 | P3 | 接口 |
|---|---|---|---|
| 地形提供 | TestTrack.createWorld | VH.World.createWorld | コントラクトオブジェクト |
| 地形描画 | TestTrack.buildScene | VH.World.buildScene | THREE.Group返却 |
| 物理姿勢描画 | 240_drive.frame | 同左（変更なし） | modelPosition/cgLocal |
| カメラ更新 | 230 rig.update | 同左（変更なし） | world.heightAt等 |
| 設定永続化 | VH.UI.save/load | 同左（変更なし） | localStorage |

## 4. 循環依存の解消案
- **Scene↔Drive循環**：DriveがScene内部（internals/camera/bloom/resize）を参照している。
  - **案A（最小）**：DriveがSceneの公開アクセスAPI（`VH.Scene.getCamera()`等）のみ使用。Scene側はDriveを呼出维持（呼出方向は单向）。
  - **案B（完全）**：DriveがSceneへ通知するコールバック登録。SceneがDriveのframe/postModelを呼出する形を维持し、Drive側のScene内部参照をAPI経由に限定。
  - **推奨**：案A（最小変更で循環を形式上解消）。

**実装前条件（Step 4・案Aを基本方針として確定）：**
> **基本方針：案A。** Scene→Driveの呼出方向は維持。Drive→Sceneの内部参照を公開API経由にする。

**実装前条件（設計要件）：**
1. **Scene→Driveの呼出方向は維持**：190_scene.jsの`VH.Drive.frame(dt,camera)`（201行）、`VH.Drive.postModel(dt)`（210行）、`VH.Drive.postModel`（172行）の呼出は維持。呼出方向はScene→Driveの单向。
2. **Drive→Sceneの内部参照を公開API経由に**：240_drive.jsの`VH.Scene.internals`（50,92,209,218行）、`VH.Scene.bloom`（78,100行）を、Sceneの公開APIで間接化。`VH.Scene.camera`（50,92,124行）と`VH.Scene.resize()`（86,111行）は既に公開API。
3. **Sceneの公開API追加を検討**：`getInternals()`/`setBloom()`/`getCamera()`等をSceneに追加。P2の呼出元（900_main等）への影響はなし。
4. **P2既存の呼出順序と動作を維持**：呼出順序（Scene.draw→Drive.frame→Drive.postModel）と挙動は変更しない。
5. **変更対象は最小限**：Sceneの公開API追加＋Driveの内部参照をAPI化する最小変更。
6. **P2回帰13項目を必須テスト**：変更後はステップ1のP2回帰13項目（24車両・HOMURA・設定保存・試走・入力等）を必ず実施。VERDICT PASSが必須。

**実装済み/未実装の区分：**
- **実装済み**：Scene→Driveの呼出（190_scene:172,201,210）。`VH.Scene.camera`/`VH.Scene.resize()`の公開API。
- **未実装（設計案）**：案AのDrive→Scene内部参照のAPI化。Sceneの公開API（getInternals/setBloom等）追加。
- **未検証**：API化後のP2回帰（未実施）。

**案Aの評価（Step 3監査に基づく）：**
- P2互換性：高（内部参照をAPI化するのみ、呼出順序・挙動維持）。
- 変更ファイル数：中（SceneにAPI追加、Driveを切替）。
- 初期化順序の複雑さ：低。
- デバッグ容易性：高。
- 将来のWorld切り替えとの相性：高。
- モバイル環境での安定性：高。
- 後方互換性：高。
- **採用理由**：最小変更で循環を形式上解消し、P2の呼出方向・挙動を維持できるため。案B/Cは変更が大きすぎてP2への影響が不要に大きくなる。

## 5. モジュール間データ流
```
入力 → Input → v.input → Physics.step → 姿勢/電信
                                          ↓
World(コントラクト) ◄── 地形高さ/接触 ──┘
                                          ↓
                                     240_drive.frame ─► Rendering(Scene.draw)
                                          ↓
                                       Camera(追従)
                                          ↓
                                   Vehicleモデル描画(m.root)
                                          ↓
                                     UI(試走開始/終了)
                                          ↓
                                      Save(設定保存)
```
