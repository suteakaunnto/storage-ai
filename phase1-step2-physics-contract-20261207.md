# 文書4 — Physics Contract（物理API契約・最重要）

`ground`/`contact`/`heightAt`/`resetSpot` を**実コードから確認**。捏造禁止。不明箇所は「未確定」と記載。

## 0. 結論（先行）

**4つの物理APIは全て実在し、P2テストコース（215_test_track.js）とP3試作（150_p3_world.js / 500_terrain.js）で実装済み。**
P2物理エンジン（210_vehicle_physics.js）はこれら4関数を**コントラクト経由**でしか使用せず、特定地形実装に依存しない。**地形生成のためP2物理エンジンを改造する設計は禁止。**

## 1. コントラクト関数一覧（実在確認済み）

| 関数 | 実装場所 | 引数 | 戻り値 | 単位 | 座標系 | 必須 | P2互換 | World接続 |
|---|---|---|---|---|---|---|---|---|
| `ground` | 215_test_track, 150_p3_world, 500_terrain | `(x, z, yMax=Infinity)` | `{h, nx, ny, nz, block}` | m | ワールドXZ | ✅ | ✅ | ✅ |
| `contact` | 215_test_track, 150_p3_world, 500_terrain | `(x, y, z, groundRef=0)` | `{depth, nx, ny, nz} \| null` | m | ワールドXYZ | ✅ | ✅ | ✅ |
| `heightAt` | 215_test_track, 150_p3_world, 500_terrain | `(x, z, yMax=Infinity)` | `number(m)` | m | ワールドXZ | ⚠任意 | ✅ | ✅ |
| `resetSpot` | 215_test_track, 150_p3_world, 500_terrain | `(x, z, heading)` | `{x, z, heading}` | m / rad | ワールドXZ | ⚠任意（存在時に使用） | ✅ | ✅ |
| `blockAt` | 215_test_track, 150_p3_world, 500_terrain | `(x, z)` | `blockId(number)` | なし | ワールドXZ | 任意 | ✅ | ✅ |

## 2. 各APIの詳細

### 2.1 `ground(x, z, yMax = Infinity)`
- **実装（215_test_track.js）**：
  ```js
  function ground(x, z, yMax = Infinity) {
    const e = .12, h = heightAt(x, z, yMax);
    const hx = (heightAt(x+e, z, yMax) - heightAt(x-e, z, yMax)) / (2*e);
    const hz = (heightAt(x, z+e, yMax) - heightAt(x, z-e, yMax)) / (2*e);
    const inv = 1 / Math.hypot(hx, 1, hz);
    return { h, nx: -hx*inv, ny: inv, nz: -hz*inv, block: blockAt(x, z) };
  }
  ```
- **引数**：`x`（ワールドX m）、`z`（ワールドZ m）、`yMax`（レイ始点高さ上限、未指定=Infinity）。
- **戻り値**：
  - `h`：地面高さ（m、Y上向き）。
  - `nx, ny, nz`：地面法線（正規化、Y成分>0）。
  - `block`：ブロックID（数値、`VH.Blocks`のid）。
- **計算**：中心差分で勾配を求め、法線を計算。`e=0.12m`の差分。
- **座標系**：Y上向き。法線は地表面向上。
- **呼び出し元（210）**：
  - `this.world.ground(x, z).h`（初期配置/サスペンション初期高さ）。
  - `world.ground(mw.x, mw.z, mw.y)`（サスペンションレイ起点）。
  - `world.ground(px, pz, mw.y)`（レイと地面の交差高さ）。
  - `world.ground(this.pos.x, this.pos.z).h`（groundRef初期値）。
- **エラー扱い**：境界外（|x|,|z|>3000）はgrassブロックにフォールバック。計算失敗は定義なし（未確定）。

### 2.2 `contact(x, y, z, groundRef = 0)`
- **実装（215_test_track.js）**：
  ```js
  function contact(x, y, z, groundRef = 0) {
    // ボックスへの貫入検出（6面）
    // 段差（STEP_MAX=0.6m）登攀判定
    // ジャンプ面・地面（y<0）の検出
    return best; // {depth, nx, ny, nz} または null
  }
  ```
- **引数**：`x, y, z`（ワールドXYZ m）、`groundRef`（車両基準地面高さ、段差判定用、未指定=0）。
- **戻り値**：
  - 接触あり：`{depth, nx, ny, nz}`。`depth`は貫入深さ（m）、法線は押し返し方向。
  - 接触なし：`null`。
- **計算**：ボックス6面の貫入深さ最小値を法線として返す。段差は登攀可能な場合のみ接触。
- **座標系**：Y上向き。法線は物体を押し返す方向。
- **呼び出し元（210）**：`world.contact(p.x, p.y, p.z, this.groundRef)`（車体サンプル点ごとに接触検出）。
- **エラー扱い**：接触なしはnull。**groundRefが不定の場合の挙動は未確定。**

### 2.3 `heightAt(x, z, yMax = Infinity)`
- **実装（215_test_track.js）**：
  ```js
  function heightAt(x, z, yMax = Infinity) {
    return Math.max(jumpHeight(x, z), boxTop(x, z, yMax));
  }
  ```
- **引数**：`x, z`（ワールドXZ m）、`yMax`（高さ上限、未指定=Infinity）。
- **戻り値**：地面高さ（m）。
- **計算**：ジャンプ面＋ボックス頂面の最大値。`yMax`でボックス頂面の可視性を制限。
- **座標系**：Y上向き。
- **呼び出し元**：物理は**直接呼出しなし**（ground経由で間接使用）。主に描画・チャンク生成で使用。
- **必須判定**：**任意**。物理はground/contact経由で高さを取得し、直接heightAtを呼出していない。
- **P2互換**：✅。

### 2.4 `resetSpot(x, z, heading)`
- **実装（215_test_track.js）**：
  ```js
  function resetSpot(x, z, heading) {
    // スパイラル探索で最も近い平坦・ボックスなし地点を探す
    for (let r = 0; r < 40; r += 2) for (let a = 0; a < 8; a++) { ... }
    return { x: px, z: pz, heading };
  }
  ```
- **引数**：`x, z`（ワールドXZ m）、`heading`（方向 rad、0=北）。
- **戻り値**：`{x, z, heading}`（リセット位置）。見つからなければ`{x:0, z:0, heading:0}`。
- **計算**：原点からスパイラルで最大40m探索。ボックス・ジャンプ面を避ける。
- **座標系**：Y上向き、heading 0=北(-Z)。
- **呼び出し元（210）**：`this.world.resetSpot ? this.world.resetSpot(this.pos.x, this.pos.z, h) : {x, z, heading}`（フォールバック付き）。
- **必須判定**：**任意**（210で存在チェック付き）。ただし存在時はリセットに使用。
- **P2互換**：✅。

### 2.5 `blockAt(x, z)`
- **実装（215_test_track.js）**：パッチ/ボックス/ジャンプ面からブロックIDを返す。
- **引数**：`x, z`（ワールドXZ m）。
- **戻り値**：ブロックID（数値）。
- **必須判定**：**任意**。物理はgroundの`block`フィールド経由で使用。
- **P2互換**：✅。

## 3. 必須契約と任意フィールドの分離

### 3.1 必須契約（物理が必須に依存）
- **`ground(x, z, yMax)` → `{h, nx, ny, nz, block}`**：サスペンション・接地判定・groundRef計算に必須。
- **`contact(x, y, z, groundRef)` → `{depth, nx, ny, nz}|null`**：衝突応答に必須。

### 3.2 任意フィールド（物理が間接使用・必須でない）
- **`resetSpot(x, z, heading)` → `{x, z, heading}`**：**任意（存在時に使用、フォールバック付き）**。210_vehicle_physics.js:529 で存在チェック付き（`this.world.resetSpot ? this.world.resetSpot(...) : {x,z,heading}`）。存在すればリセットに使用、未定義時はフォールバック。物理の必須依存ではない。
- **`heightAt`**：物理は直接呼出さず、ground/contact経由で高さを取得。描画/チャンク生成に必須。
- **`blockAt`**：物理はgroundの`block`フィールド経由。個別呼出は任意。
- **`ground`の`yMax`引数**：物理は`mw.y`を渡す場合と渡さない場合がある。未指定時はInfinity。

### 3.3 返却オブジェクトの必須フィールド
- `ground`：`h`（数値）、`nx/ny/nz`（数値）、`block`（数値）。**これらを欠一すると物理が壊れる。**
- `contact`：`depth`（数値）、`nx/ny/nz`（数値）。**nullは許容。**
- `resetSpot`：**任意**（存在時に使用）。存在時の返却フィールドは `x, z, heading`（数値）。未定義時は物理がフォールバック値 `{x,z,heading}` を使用するため、必須ではない。

## 4. 単位・座標系の共通仕様

| 項目 | 仕様 |
|---|---|
| 単位 | メートル（m）。速度はm/s。角度はrad。 |
| 原点 | 車両スポーン位置（TestTrack: 0,0）。 |
| X軸 | 右方向（東）。 |
| Y軸 | 上方向（高さ）。 |
| Z軸 | 前方向（北）。heading 0 = -Z（北）。 |
| 座標系 | **ワールド座標（XZ平面、Y上向き）**。物理・World・Camera・Vehicleすべて共通。 |
| 法線 | 地表面向上（ny>0）。 |

## 5. 呼び出しタイミング（210_vehicle_physics.js）

| タイミング | 呼出 | 目的 |
|---|---|---|
| 車両配置（place） | `ground(x,z).h` | 初期接地高さ |
| サスペンション計算（step） | `ground(mw.x,mw.z,mw.y)` | ホイールレイと地面交差 |
| groundRef更新 | `ground(pos.x,pos.z).h` | 車両基準地面高さ |
| 衝突応答 | `contact(p.x,p.y,p.z,groundRef)` | 車体サンプル点の接触 |
| リセット | `resetSpot(pos.x,pos.z,heading)` | リセット位置決定 |

## 6. エラー扱い
- **境界外**：TestTrackは`|x|,|z|>3000`をgrassにフォールバック。
- **接触なし**：`contact`はnull返却。
- **resetSpot失敗**：`{x:0,z:0,heading:0}`にフォールバック。
- **未確定**：地形生成中の計算エラー（NaN/Infinity）に対する明示的処理は**未確定**。

## 7. 地形生成のためのP2物理改造禁止
- **現行物理エンジンは地形実装に非依存**（コントラクト経由）。**地形生成のため物理を改造する必要は一切ない。**
- **禁止事項**：物理エンジン（210）の剛体・タイヤ・サスペンション・駆動系のロジック変更。物理が特定地形（TestTrack）の実装を直接参照する改造。
- **正しい方向**：World側でコントラクト関数を満たす実装を提供し、WorldFactoryで差し替える。物理は変更せず。

## 8. 未確定事項
- `ground`/`contact`の計算で`NaN`が返る場合の物理挙動（未確定）。
- `resetSpot`が見つからない場合のフォールバック先（TestTrackは0,0だが、P3ワールドでは未確定）。
- `yMax`引数のP3ワールドでの正確な動作（未確定）。
