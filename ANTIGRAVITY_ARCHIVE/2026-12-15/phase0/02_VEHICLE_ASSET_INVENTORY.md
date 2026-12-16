# 2. 車両資産一覧（Vehicle Asset Inventory）

アーカイブ `VEHICLE_DRIVING_SYSTEM_ARCHIVE/` に収録された全資産の詳細一覧と再利用可能範囲。

---

## 2.1 ファイル別資産一覧（全33プログラム関連ファイル＋ドキュメント16件）

### A. 共通基盤（`source/shared-dependencies/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `000_core.js` | 70 | 1,740 B | `CONFIG`, `Math`, `State` | 名前空間初期化、`carGfx`/`physics` 定数、数学補助、`State`（選択車・LOD・塗装・ステア・ドア・ライト等） | **直接再利用**（新規ゲーム用設定は拡張テーブルで追加） |
| `190_scene.js` | 221 | 13,522 B | `Scene` | Three.js レンダラ、PMREMスタジオ環境、3灯照明+影、Reflector円盤舞台、EffectComposer+UnrealBloomPass+OutputPass、`select`, `spawnAuxiliaryVehicle`, 描画ループ | **ショールーム流用／ワールド描画はアダプタ分離** |
| `900_main.js` | 29 | 1,219 B | `Game` | `VH.UI.init()`, `VH.Scene.init()`, `VH.Scene.select()`, `requestAnimationFrame` ループ起動 | **参照のみ**（新ゲームのステートマシンへ置き換え） |

### B. 車両カタログ（`source/vehicles/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `100_car_data.js` | 93 | 8,965 B | `Cars`, `CarNames`, `CarShapes`, `WheelNames`, `WheelColors`, `Paints` | 24台定義（ID/名称/カナ/メーカー/形状種別/3軸寸法/PS/重量/最高速/駆動/年式/色/タイヤ半径/ホイール/説明/PI/バー値）、14形状のロフト断面制御点、ホイール10種名・7色・塗装12色 | **完全無改変再利用**（車名はP6のみ `CarNames` 更新対象） |

### C. 車両モデル・外装・パーツ・LOD（`source/vehicle-models/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `105_cabins.js` | 90 | 4,680 B | `Cabins` | 24台それぞれのキャビン前後・ベルト・ルーフ高・開放種別（`tsubame` のみ `open`）・A/B/Cピラー開口計算、`rotaryCoupe` 曲線ルーフ関数 | **完全無改変再利用** |
| `106_surface.js` | 197 | 9,072 B | `VehicleGeometry` | 車体・フェンダー・ボンネットクラウン・タイヤハウス切削 `inArch`・`wheelPose` の解析的幾何契約（モデル生成と物理寸法が同一ソースを参照） | **完全無改変再利用** |
| `107_lamp_spec.js` | 36 | 1,814 B | `LampSpec` | リトラクタブルライト5車種（`hachi`, `kitsune`, `homura`, `shuto`, `cecil`）の格納ウェル・ヒンジ角度・開閉時間仕様 | **完全無改変再利用** |
| `110_voxelize.js` | 428 | 27,561 B | `CarModels` | Hermite断面補間、0.05/0.10m ボクセル化、0.20/0.40m シルエット保護付き粗LODリサンプリング、露出面+頂点AOメッシャー、左右ドア別グループ分割、`rotaryCoupe` 3連インテーク/コークボトル形状 | **完全無改変再利用** |
| `120_parts_materials.js` | 386 | 25,491 B | `CarMaterials`, `CarParts` | 5種塗装（ソリッド/メタリックフレーク/パール/マット/クローム）シェーダー + `vhDirt` 汚れシェーダー、共有 `Box`/`Cylinder` によるバンパー・リップ・ミラー・ハンドル・マフラー・ウイング・`rotaryCoupe` 専用エアロ/リアスポイラー/ナンバー生成 | **完全無改変再利用** |
| `125_headlights.js` | 131 | 7,061 B | `Headlights` | 固定式プロジェクター/DRL＋リトラクタブル式（0.025m高精細格納ユニット・干渉回避オフセット・臨界減衰ばねアニメ・`THREE.SpotLight` ビーム連動） | **完全無改変再利用** |
| `130_wheels.js` | 85 | 4,114 B | `Wheels` | 0.02〜0.04m ボクセルタイヤ + 10種リム（5/6/10本、ディッシュ、深リム、メッシュ、ターボファン、Yスポーク、2ピース、スチール）+ ディスク・キャリパー・ラグナット、`drift` 車キャンバー角対応 | **完全無改変再利用** |
| `140_distance_detail.js` | 166 | 6,874 B | `DistanceDetail` | カメラ距離ヒステリシスによる3段階ディテールカリング（NEAR ≤11.2m / MID ≤16.8m / FAR >16.8m）と影キャスト最適化 | **完全無改変再利用** |

### D. 車両内装・HOMURA RT-A 専用内装（`source/vehicle-interior/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `115_interiors.js` | 104 | 5,796 B | `Interiors` | 23台用キャビン相対簡易内装（シート・ダッシュ・ステアリング・コンソール・ワイパー配置＋ルーフ/側面クリアランス自動監査）＋HOMURA分岐 | **完全無改変再利用** |
| `116_homura_interior_materials.js` | 357 | 20,243 B | `HomuraInteriorMaterials`, `HomuraVoxel` | 24種専用パレット（カーペット・ステッチ・RECARO布・ケブラー・メーター文字盤・発光LED等）＋任意回転対応SDFプリミティブ＋高密度ボクセルGrid＋Greedyメッシャー | **完全無改変再利用** |
| `117_homura_interior.js` | 1,084 | 68,786 B | `HomuraInterior` | 2002 FD3S Spirit R Type A モチーフ RHD 2シーター高密度内装（0.2cmステッチ・0.8cm 5連メーター+Canvas目盛り・1cmダッシュ/センタースタック/ペダル/RECAROバケット/左右独立ドアカード/シートベルト・2cmフロア/ヘッドライナー）、`setTelemetry()` 契約、運転席カメラ | **完全無改変再利用**（UIボタン配置のみワールドHUD競合に注意） |
| `118_homura_interior_lod.js` | 70 | 4,262 B | `HomuraInteriorLOD` | HOMURA専用4段階距離LOD（`INT_NEAR` ≤9.6m / `INT_MID` ≤13.8m / `INT_FAR` ≤19.0m / `INT_HIDDEN` >19.0m）＋ジオメトリ/テクスチャ完全破棄 (`dispose`) | **完全無改変再利用** |

### E. 物理演算・スペック・路面・テストワールド（`source/physics/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `200_blocks.js` | 65 | 4,699 B | `Blocks` | ブロックID 0〜31（名前・固体/透過・摩擦・RGB・路面クラス・凸凹 `roughness`）およびタイヤ7種×路面7種グリップ表 `TYRE_GRIP` + `tyreGrip(compound, blockId, wet)` | **完全無改変再利用**（ワールド追加ブロックは拡張マッピングで対応） |
| `205_vehicle_specs.js` | 224 | 18,045 B | `VehicleSpecs` | 12種エンジン特性、24台個別チューニングテーブル `CHAR`、最高速ベース空力 `Cd` 自動キャリブレーション (`calibrate`)、PI計算 | **完全無改変再利用**（アップグレード/チューニングは拡張ラッパで対応） |
| `210_vehicle_physics.js` | 544 | 35,729 B | `Physics` | 120Hz半陰的剛体、4輪レイキャストサスペンション（デグレッシブダンパー+バンプストップ+前後スタビ）、Pacejka合成スリップ楕円タイヤモデル、駆動系（FF/FR/AWDビスカス+LSD+AT/MT/EV変速）、ABS/TCS/段階別STM、空中姿勢制御、多点OBBサンプル衝突（段差乗り越え+反発・摩擦）、`getState`/`setState`（リワインド用）、`reset` | **中核資産として再利用**（衝突/ウェット/車vs車は拡張検討） |
| `215_test_track.js` | 131 | 8,053 B | `TestTrack` | P2検証用テストワールド（`ground`/`contact`/`heightAt`/`resetSpot` コントラクト実装：6種路面パッチ、0.5m/1.0m段差、1.5m壁、テーブルトップジャンプ） | **Phase 2 単独プレビューで直接再利用** |

### F. 入力・カメラ・音声・運転制御・エフェクト・UI（`source/input/`, `camera/`, `audio-interface/`, `driving/`, `vehicle-ui/`）
| ファイル | 行数 | サイズ | 公開API (`VH.*`) | 主な内容・役割 | 再利用区分 |
|---|---:|---:|---|---|---|
| `220_input.js` | 106 | 5,996 B | `Input`, `Rewind` | キーボード/ゲームパッド/タッチ統合、ペダル0.12sランプ、速度依存ステアレート、`Rewind.Buffer`（30s/0.05s刻みリングバッファ） | **再利用+拡張**（マップ/フォト/後ろ見等のキー追加） |
| `222_touch_controls.js` | 226 | 14,343 B | `TouchControls` | モバイル/タブレット用マルチタッチUI（スライド操舵/ボタン操舵切替、ペダル間指スライド、補助ボタン、手動ギア切替、各種キャンセル時安全解放） | **完全再利用**（スマホ/REDMAGIC Astra向け重要資産） |
| `225_engine_sound.js` | 81 | 5,485 B | `EngineSound` | WebAudioプロシージャル合成（点火周波数ベースの3倍音オシレーター、吸気フィルタ、シフト時負荷カット、タイヤ鳴き、路面ノイズ） | **再利用+拡張**（衝突音・風・水・BGM・立体音響を追加） |
| `230_chase_camera.js` | 154 | 11,561 B | `ChaseCamera` | 車体ローカル解決・速度補正・ドリフト追従角・G前後引き・横Gロール・コーナー注視点・地形回避付き `Rig`（`chase`/`far`/`bumper`） | **再利用+拡張**（`hood`/`freelook`/`photo`/他車視点追加） |
| `240_drive.js` | 298 | 20,606 B | `Drive` | ショールーム⇄試走切替、120Hz固定ステップ+描画補間、ブルーム閾値4.5切替、運転HUD、P3旧試作フック含む | **Phase 2/3 でアダプタ置換または整理して再利用** |
| `245_surface_fx.js` | 88 | 6,800 B | `SurfaceFX` | 260粒子固定プールによる路面別スプレー（草・土・砂利・砂・雪・氷・スモーク）＋路面グリップ5段階UI情報 | **再利用+拡張**（スキッドマーク/火花/水しぶき追加） |
| `500_ui.js` | 255 | 14,436 B | `UI` | ショールームDOM UI、`localStorage` (`voxelFestival.showroom.v1`) 保存/読込、SVGシルエット生成、デバッグ情報表示 | **ショールーム流用／ゲーム全体UIは新規拡張** |

### G. CSS・ライブラリ
| ファイル | 行数 | サイズ | 役割・内容 | 再利用区分 |
|---|---:|---:|---|---|
| `assets/css/00_showroom.css` | 366 | 34,585 B | ショールームUI＋REDMAGIC Astra (`1067x541`) / Xperia (`843x331`) 等レスポンシブ調整済みCSS | **直接再利用** |
| `assets/css/10_drive.css` | 41 | 4,167 B | P2試走HUD用CSS（タッチ時自動レイアウト移動対応含む） | **直接再利用** |
| `assets/css/12_touch_drive.css` | 64 | 7,121 B | タッチ運転レイヤーCSS（縦/横/狭画面・safe-area対応） | **直接再利用** |
| `libraries/local/three.min.js` | 4,484 | 772,223 B | Three.js **0.187.0**（MIT）+ `Reflector`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass` をグローバル `THREE` / `VHThreeExtras` として同梱 | **そのまま同梱必須（バージョン固定）** |

---

## 2.2 全24車両の定義・計算スペック一覧（実測値）

`100_car_data.js` のカタログ値および `205_vehicle_specs.js` (`Node.js` 実行実測) に基づく全24台の一覧。

| # | ID | 仮称名 | メーカー(仮) | 形状プロファイル | 駆動 | PS | kg | 最高km/h | Cat PI (級) | Phys PI | エンジン種別 | 変速 | タイヤ | Cd | Cl | 軸距m | トレッドm | 制限要因 | 特殊機能 |
|---:|---|---|---|---|---|---:|---:|---:|---|---|---:|---|---|---:|---:|---:|---:|---|---|
| 1 | `kei_tora` | KEI-TORA K1 | KOMAME | `keiTruck` | FR | 64 | 750 | 130 | 348 (D) | 349 | `kei` | 5MT/AT | `street` | 0.446 | 0.00 | 2.08 | 1.19 | drag | 荷台 |
| 2 | `mochi` | MOCHI KEI | KOMAME | `kei` | FF | 64 | 820 | 140 | 352 (D) | 362 | `keiTurbo` | 4sp | `street` | 0.343 | 0.02 | 2.10 | 1.19 | drag | — |
| 3 | `hachi` | HACHI AE | AKATSUKI | `retro` | FR | 130 | 950 | 190 | 413 (D) | 436 | `na4` | 5sp | `street` | 0.313 | 0.05 | 2.59 | 1.34 | drag | リトラ |
| 4 | `kitsune` | KITSUNE RX | AKATSUKI | `coupe` | FR | 280 | 1250 | 250 | 517 (C) | 539 | `rotary` | 5sp | `sport` | 0.280 | 0.08 | 2.65 | 1.47 | drag | リトラ・丸テール |
| 5 | `kaze` | KAZE R34 | KAZE MOTORS | `coupe` | AWD | 330 | 1550 | 270 | 544 (C) | 569 | `turbo6` | 6sp | `sport` | 0.280 | 0.20 | 2.85 | 1.53 | drag | ウイング・丸テール |
| 6 | `tsubame` | TSUBAME S2 | AKATSUKI | `roadster` | FR | 250 | 1250 | 240 | 495 (D) | 522 | `na4High` | 6sp | `sport` | 0.285 | 0.08 | 2.54 | 1.46 | drag | オープンキャビン |
| 7 | `ryu` | RYU GT | KAZE MOTORS | `coupe` | FR | 330 | 1500 | 280 | 552 (C) | 564 | `turbo6` | 6sp | `sport` | 0.280 | 0.08 | 2.80 | 1.59 | drag | 丸テール |
| 8 | `hayate` | HAYATE EVO | ARASHI | `sedan` | AWD | 280 | 1350 | 245 | 510 (C) | 544 | `turbo4` | 5sp | `sport` | 0.280 | 0.18 | 2.75 | 1.50 | drag | ウイング・スクープ |
| 9 | `sora` | SORA ST | ARASHI | `sedan` | AWD | 300 | 1400 | 250 | 522 (C) | 548 | `turbo4` | 6sp | `sport` | 0.280 | 0.18 | 2.77 | 1.47 | drag | ウイング・スクープ・金ホイール |
| 10 | `neko` | NEKO COUPE | KOMAME | `coupe` | FR | 230 | 1250 | 230 | 478 (D) | 495 | `na4` | 6sp | `street` | 0.280 | 0.08 | 2.60 | 1.48 | drag | — |
| 11 | `oni` | ONI MIDSHIP | ONI WORKS | `super` | AWD | 580 | 1700 | 307 | 690 (B) | 670 | `v8Turbo` | 7sp | `sport` | 0.308 | 0.45 | 2.78 | 1.65 | drag | — |
| 12 | `raijin` | RAIJIN GT | KAZE MOTORS | `coupe` | AWD | 600 | 1750 | 315 | 703 (A) | 663 | `turbo6` | 6sp | `sport` | 0.280 | 0.08 | 2.96 | 1.67 | drag | 丸テール |
| 13 | `kabuto` | KABUTO V12 | ONI WORKS | `hyper` | AWD | 1000 | 1600 | 380 | 953 (S2) | 866 | `v12` | 7sp | `slick` | 0.310 | 0.90 | 2.93 | 1.77 | drag | 可動ウイング |
| 14 | `yama` | YAMA CRAWLER | YAMABIKO | `suv` | AWD | 110 | 1100 | 145 | 369 (D) | 367 | `turbo4` | 5sp | `offroad` | 0.420 | 0.00 | 2.29 | 1.24 | drag | 背面タイヤ・ルーフキャリア |
| 15 | `gorilla` | GORILLA TRUCK | YAMABIKO | `pickup` | AWD | 400 | 2300 | 200 | 510 (C) | 442 | `bigV8` | 6sp | `offroad` | 0.450 | 0.00 | 3.27 | 1.61 | drag | 荷台 |
| 16 | `homura` | **HOMURA RT-A** | AKATSUKI | `rotaryCoupe` | FR | 280 | 1270 | 265 | 525 (C) | 562 | `rotary` | 5sp | `sport` | 0.280 | 0.24 | 2.46 | 1.56 | drag | **専用高密度RHD内装**・リトラ・専用エアロ |
| 17 | `rally` | RALLY GR-X | ARASHI | `hatch` | AWD | 380 | 1250 | 230 | 555 (C) | 550 | `turbo4` | 6sp | `rally` | 0.450 | 0.26 | 2.47 | 1.55 | drag | ウイング |
| 18 | `drift` | KAMIKAZE DRIFT | ONI WORKS | `coupe` | FR | 900 | 1200 | 280 | 853 (S1) | 740 | `v8Turbo` | 6sp | `drift` | 0.360 | 0.20 | 2.73 | 1.69 | **limiter** | キャンバー角・大舵角・スクープ・ウイング |
| 19 | `shuto` | SHUTO SPECIAL | KAZE MOTORS | `retro` | FR | 800 | 1450 | 340 | 831 (S1) | 749 | `turbo6` | 6sp | `sport` | 0.325 | 0.17 | 2.90 | 1.58 | drag | リトラ・ウイング |
| 20 | `van` | VAN-GO | KOMAME | `van` | FR | 130 | 1500 | 160 | 375 (D) | 375 | `na4` | 5sp | `street` | 0.280 | 0.00 | 2.92 | 1.49 | drag | 強ハンドブレーキ(hb=1.4) |
| 21 | `monster` | MONSTER ONI | YAMABIKO | `pickup` | AWD | 1500 | 4000 | 160 | 986 (S2) | 473 | `bigV8` | 4sp | `offroad` | 0.580 | 0.00 | 2.98 | 1.86 | **limiter** | 巨大タイヤ(0.74m)・ハイリフト(+0.73m) |
| 22 | `proto` | PROTO-X | MIRAI LAB | `proto` | AWD | 1100 | 1100 | 400 | 999 (X) | 955 | `v12` | 7sp | `slick` | 0.358 | 1.30 | 3.01 | 1.79 | drag | 可動ウイング |
| 23 | `neon` | NEON KAI | MIRAI LAB | `super` | AWD | 700 | 1900 | 260 | 714 (A) | 631 | `ev` | 3sp | `sport` | 0.360 | 0.45 | 2.84 | 1.66 | **limiter** | EV変速・低重心フロア電池 |
| 24 | `cecil` | RETRO CECIL | ARASHI | `retro` | AWD | 180 | 1150 | 200 | 438 (D) | 457 | `turbo4` | 5sp | `rally` | 0.356 | 0.17 | 2.53 | 1.42 | drag | リトラ・ウイング |

---

## 2.3 車両システム詳細構造まとめ（監査項目A網羅）

1. **4輪接地・駆動・制動処理 (`210_vehicle_physics.js`)**:
   - 各輪の取り付け点 `mount` から車体 `-up` 方向へ接地レイを2パス評価（垂直投影 → `up` ベクトル考慮位置の再サンプル）。
   - サスペンション：静止たわみ35%基準のばね定数 `k`、縮み/伸び非対称デグレッシブダンパー（`knee = 1.5 * restLength`、超過勾配0.3）、80%超ゴムバンプストップ、前後独立配分 (`rollFront`) 付きアンチロールバー。
   - タイヤ：縦・横ピークスリップ率（`K_PEAK`, `A_PEAK`）で正規化した合成スリップベクトルにより Pacejka Magic Formula を評価し、摩擦楕円上で最大力 `1.05 * muLoad` に収束。荷重感度（`clamp(1.1 - 0.1 * load / staticLoad, 0.82, 1.12)`）あり。ホイルスピンは暗黙的線形化で 120Hz 安定化。
   - 駆動・制動：FF / FR / AWD（前後トルク配分 `awdRear` + センタービスカスカップリングゲイン140）+ 駆動軸LSD（ゲイン110）+ 前後ブレーキ配分（MID 0.58 / その他 0.62）+ ABS（`slipRatio < -0.15` で 0.3倍緩和）+ ハンドブレーキ（後輪制動 + FR/AWD クラッチ開放）。
2. **路面ごとのグリップ判定 (`200_blocks.js`)**:
   - `VH.Blocks.TYRE_GRIP` に 7タイヤ × 7路面クラス（`tarmac`, `gravel`, `dirt`, `sand`, `snow`, `ice`, `wet`）を実装済み。`drift` タイヤのみ横方向係数 `lateral: 0.8` を持つ。
   - **未接続点**: `210_vehicle_physics.js` 321行目の `VH.Blocks.tyreGrip(s.tyre.compound, w.block)` は第3引数 `wet` を渡していないため、雨天時はワールド側または天候システムから `wet` 状態を供給する必要がある。
3. **車両LODと車両間共通処理**:
   - 外装ボクセル解像度：4段階（`0.05 / 0.10 / 0.20 / 0.40m`）。`0.20 / 0.40m` は 0.05m グリッドからのシルエット保護付きリサンプリングで薄型ルーフ・ピラー欠損を防止（`rotaryCoupe` のみ独自直生成）。
   - 距離適応ディテール（`140_distance_detail.js`）：3段階（`NEAR <=11.2m`, `MID <=16.8m`, `FAR >16.8m`、各ヒステリシスバンド付き）。
   - HOMURA内装LOD（`118_homura_interior_lod.js`）：4段階（`INT_NEAR <=9.6m`, `INT_MID <=13.8m`, `INT_FAR <=19.0m`, `INT_HIDDEN >19.0m`）。
   - **車両間共通化**: 24台すべてが `VH.Cabins` + `VH.VehicleGeometry` + `VH.CarModels` + `VH.CarMaterials` + `VH.CarParts` + `VH.Wheels` + `VH.VehicleSpecs` + `VH.Physics.Vehicle` の単一パイプラインを共有している（`rotaryCoupe` / `homura` とリトラ5台・SUV・荷台車のみ条件付き詳細生成を追加）。
4. **再利用範囲の境界**:
   - **そのまま使う資産**: `000_core`, `100_car_data`, `105–140`, `115–118`, `200`, `205`, `210`, `215`(P2検証用), `220`, `222`, `225`, `230`, `245`, `three.min.js`, `00_showroom.css`, `10_drive.css`, `12_touch_drive.css`
   - **外側にアダプタ/拡張を設ける対象**: `190_scene.js`（ワールド描画分離）、`240_drive.js`（P3旧試作スポーン `-3000,1600` とチャンクフックの整理）、`500_ui.js` / `900_main.js`（新ゲーム全体ステートとUI連携）、`world` 実装（`ground`, `contact`, `heightAt`, `resetSpot` コントラクトの提供）。
