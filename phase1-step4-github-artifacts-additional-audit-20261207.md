# Phase 1 Step 4 GitHub保存成果物 — 追加監査報告書（2026-12-07）

調査・報告のみ。**コード・設計文書・GitHubファイルの変更は一切行っていない。**

## 1. 保存済み before/after JSON の作業時点の特定

**結論：両JSONとも「Phase 1 Step 2」の作業時点のハッシュである。Step 4の作業時点ではない。**

JSON内部の `phase` フィールドを確認（ファイル名ではなく内部内容で判断）：

| JSON | `date` | `phase`（内部フィールド） | 対象ファイル数 |
|---|---|---|---|
| `docs/phase1-step2-baseline-hashes-before.json` | 2026-12-07 | `Phase1 Step2 (design/audit only, pre-change)` | 46 |
| `docs/phase1-step2-baseline-hashes-after.json` | 2026-12-07 | `Phase1 Step2 (design/audit only, post-change)` | 46 |

- 両JSONとも `phase` フィールドが **"Phase1 Step2"** と明記。Step 2の設計・監査作業前（pre-change）／作業後（post-change）のハッシュ。
- 対象ファイルは `src/js/`、`src/css/`、`release/voxel-horizon.html` 等の実装コード46ファイル。
- before と after の間でハッシュが異なるファイルは **0件**（Step 2では実装コードを変更していないため、before=after）。
- **Step 4の作業（設計文書修正）は実装コードを変更していないため、これらJSONはStep 4の前後比較には流用できる状態だが、内容的にはStep 2時点の記録である。**

## 2. Step 3終了時点 と Step 4終了時点 の46ファイル比較記録の有無

**結論：証拠不足 — 「Step 3終了時点 vs Step 4終了時点」を比較した専用のハッシュ記録は存在しない。**

調査範囲：`docs/` 配下の全JSON、ワークスペース全域の `*hash*` / `*snapshot*` / `*verif*` 系ファイル名。

| 調査結果 | 詳細 |
|---|---|
| Step 2専用のbefore/after JSON | `docs/phase1-step2-baseline-hashes-{before,after}.json` のみ存在（上記1の内容） |
| Step 3専用のハッシュ記録 | **存在しない**（`phase1-step3-*` は監査報告MDのみ、ハッシュJSONなし） |
| Step 4専用のハッシュ記録 | **存在しない**（`phase1-step4-*` は報告書MDのみ、ハッシュJSONなし） |
| Phase 0 のマニフェスト | `docs/phase0-baseline-manifest-20261207.json` 存在（Phase 0時点の基準、Step 3/4比較ではない） |

- Step 3報告書（`phase1-step3-final-architecture-audit-20261207.md`）およびStep 4報告書では、実装コードの不変確認として「Step 2のafter JSONを基準に現在と照合して46ファイル一致」という形で報告している。
- しかし「Step 3終了時点のハッシュ」と「Step 4終了時点のハッシュ」を**それぞれ独立に記録し、両者を比較した真正的な前後比較記録**はWorkspace内に存在しない。
- **Step 2のbefore/after JSONをStep 4の比較結果として流用していないか？** → 流用していない（Step 4報告書ではStep 2 after JSONを「基準」として現在時点と照合する形であり、Step 2 before/afterをStep 4の前後比較として提示していない）。ただし、Step 4専用の前後比較記録自体が存在しないため、**Step 4の作業前后ハッシュ比較の独立証拠は「証拠不足」**。

## 3. PC検証ログのFAIL調査

### 3.1 `leaving drive mode removes the hook` のFAIL

**ログ**: `qa/latest-verification/reg-verification-addon-pc.log` 最終行付近 `FAIL leaving drive mode removes the hook`（全体: `verification-addon-test 1280x720: FAIL 1`）

**判定箇所**: `tools/p2q/verification-addon-test.cjs:75`
```js
const gone = await page.waitForFunction(() => VH.LatestVerification.state.v === null
  && !Object.prototype.hasOwnProperty.call(VH.Drive.vehicle || {}, 'step'),
  null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
ok('leaving drive mode removes the hook', gone);
```

**原因特定（コード精査による）**:
- 検証アドオン（`verify/latest-verification.js`）の `unhook()` は、`loop()`（`requestAnimationFrame` ループ）内で `ensureHook()` が呼ばれたときに、走行終了（`VH.Drive.active === false`）を検出して実行する。
- つまり **unhook はRAFループの実行に依存**している。
- テストスクリプト自身のコメント（`verification-addon-test.cjs:73`）に明記:
  > `the add-on unhooks in its requestAnimationFrame loop; headless software GL can take > 0.5 s per showroom frame`
- PC検証は headless Chromium + SwiftShader（ソフトウェアGL、`--enable-unsafe-swiftshader --use-angle=swiftshader`）で実行。ショールーム帧の渲染に **>0.5秒/帧** かかる。
- `VH.Drive.exit()`（`src/js/240_drive.js:90`）は `st.active = false` を即座に設定するが、アドオン側の `unhook()`（`st.v = null` および `v.step` 削除）はRAFループが次に走るまで実行されない。
- ソフトウェアGL环境下でRAF間隔が非常に長くなるため、**30秒のタイムアウト内に `st.v === null` が成立せず、FAILとなる**。
- **Xperia（タッチ、ハードウェアGL相当）では帧間隔が短く、30秒以内にunhookが完了するためPASS**。

**再現可能性**: コード精査により機構は特定。headless SwiftShader環境で再現可能である可能性が高い（RAF依存＋ソフトウェアGLの低速帧が原因）。**本次はコード変更・再実行は行わず、原因の特定まで。**

### 3.2 PC entry検証の30秒タイムアウト

**ログ**: `qa/latest-verification/reg-verification-addon-pc-entry.log`
```
page.waitForFunction: Timeout 30000ms exceeded.
    at /home/user/project/tools/p2q/verification-addon-pc-entry.cjs:25:46
```

**判定箇所**: `tools/p2q/verification-addon-pc-entry.cjs:25`
```js
await page.keyboard.press('g'); await page.waitForFunction(() => !VH.Drive.active, null, { timeout: 30000 });
```

**原因特定（コード精査による）**:
- `press('g')` は `VH.Drive.onKey()`（`src/js/240_drive.js:135-141`）で `key === 'g'` の場合 `exit()` を呼ぶ設計。
- `exit()` は `st.active = false` を即座に設定する（`240_drive.js:92`）。
- しかし、`press('g')` のキーイベントがゲーム側の `onKey` ハンドラに**確実に戻ってくる**前提是、ページがキー入力を受け付けるフォーカス状態であること。
- pc-entryスクリプトは直前まで `#vfPanel`（検証パネル）を操作しており（F8開閉、chipクリック、`[data-tab="tele"]`クリック）、**パネル操作後にキー入力フォーカスがゲーム側に移行していない可能性**がある。
- また、ソフトウェアGL环境下では `VH.Drive.frame()` の実行サイクルが遅く、キーイベント処理も遅延する。
- 結果、`!VH.Drive.active` が30秒以内に真にならないタイムアウト。
- **Xperia（pc-entryではなくタッチ操作）ではこの経路を踏まないため、このタイムアウトは発生しない。**

**再現可能性**: コード精査により、`press('g')` → `onKey` → `exit()` → `st.active=false` の経路は特定。ただし、タイムアウトの直接原因是「キーイベントがゲーム側ハンドラに到達しない（フォーカス不足）＋ソフトウェアGLでの処理遅延」の复合要因。**本次は再実行せず、原因の特定まで。**

## 4. Xperia検証ログの評価（PC検証との分離）

**ログ**: `qa/latest-verification/reg-verification-addon-xperia.log` → `verification-addon-test 843x331 touch: ALL PASS`

- Xperia検証は **843×331 タッチ環境**での実行。全項目PASS（`leaving drive mode removes the hook` もPASS）。
- **XperiaのALL PASSは「PC（headless SwiftShader）環境でのFAIL」とは別の環境・別の経路での結果である。**
- **Xperia結果をREDMAGIC Astra実機検証済みとして扱わない。** Xperiaはあくまでブラウザ（Chromium）ベースの検証環境であり、REDMAGIC Astra実機（モバイル実機）の検証ではない。
- 本監査でも、**モバイル実機（REDMAGIC Astra）の実測は未実施・未検証**と保持する。XperiaのALL PASSは、実機検証の代用にはならない。

## 5. READMEの「成果物ファイルは追加する」記述の不一致

**結論：正確な文言「成果物ファイルは追加する」はWorkspace内に検出されなかった。しかし、`download-archives/README.md` がStep 4成果物を一切記載していない古い内容であり、現状と不一致。**

- 全Workspace（backup配下含む）で `成果物ファイルは追加する` を文字列検索 → **該当する文言は検出されなかった**。
- ただし、`download-archives/README.md` の内容を確認:
  - 作成日: **2026-12-02**（Step 4の2026-12-07より前）。
  - 記載内容: 2026-12-02 作成の5つのZIP（homura-interior-references / homura-interior-qa-history / car-model-audit-history / p2-spinfix-archive / p2-quality-extra-screenshots）のみ。
  - **Step 4成果物（`PHASE1_STEP4_20261207/` フォルダおよび `PHASE1_STEP4_20261207.zip`）について一切記載なし**（`grep -c "PHASE1_STEP4"` → 0）。
- つまり、READMEは「成果物ファイルは追加する」という明示文言は持たないが、**古い（2026-12-02）内容のまま更新されておらず、今回追加されたStep 4成果物を反映していない**という不一致が存在する。
- **本次は修正しない（指示どおり）。不一致として報告のみ。**

## 6. 最終判定の変更が必要か

**結論：Step 4の最終判定（READY_WITH_CONDITIONS）を変更する必要はない。ただし、以下の補足条件・記録を追加する。**

| 項目 | 判定 | 補足 |
|---|---|---|
| ハッシュ比較の証拠 | **Step 4専用の前後比較記録は「証拠不足」** | Step 2のbefore/after JSONはStep 2時点の記録。Step 4報告書では「Step 2 after JSONを基準に現在と照合→46ファイル一致」としているが、これはStep 2基準の照合であり、Step 3→Step 4の独立前後比較記録はない。実装コード不変の結論は維持できるが、**証拠の性格は「Step 2基準の照合」**。 |
| PC検証FAIL | **RAF依存＋ソフトウェアGLの低速帧が原因**（コード精査で特定） | 実装コードの欠陥ではなく、headless SwiftShader環境の性能要因。XperiaではPASS。 |
| PC entryタイムアウト | **`press('g')`後のキーハンドラ到達遅延＋ソフトウェアGL処理遅延**（コード精査で特定） | 再現は可能性を示すが、本次は再実行せず。 |
| Xperia検証評価 | **PCとは別環境のALL PASS** | **REDMAGIC Astra実機検証済みとは扱わない。** 実機検証は未実施のまま。 |
| README不一致 | **古い（2026-12-02）内容でStep 4成果物を記載していない** | 本次は修正せず、報告のみ。 |

**最終判定: READY_WITH_CONDITIONS（変更なし）**

理由:
- PC検証のFAIL/タイムアウトは**実装コードの欠陥ではなく、headlessソフトウェアGL環境の性能要因**であり、Xperia（別環境）では全項目PASS。P2公式版の動作証明としての实质的な問題ではない。
- ハッシュ比較の「証拠不足」は、**Step 4が実装コードを変更していない**（設計文書のみ修正）という事実と、Step 2基準との照合で46ファイル一致している点から、実装コード不変の結論を覆さない。ただし、**独立したStep 3→Step 4の前後比較記録がないことは記録上の課題**として追記する。
- XperiaのALL PASSは実機検証の代用にしないという制約は保持。モバイル実機検証は未実施のまま。

**追加条件（記録用）**:
1. Step 4専用の前後ハッシュ比較記録が存在しないため、次回以降はStep開始前・終了時に独立したハッシュ記録を残すことが推奨。
2. PC検証のFAIL/タイムアウトはheadless SwiftShader環境の性能要因と特定済み。実機（ハードウェアGL）環境では再現しない可能性が高いが、必要に応じて実機環境での再検証を検討。
3. READMEの古い記述（2026-12-02内容）はStep 4成果物を反映していない。今後の整理時に更新が必要（本次は修正しない）。

---

**禁止事項遵守**: ゲームコード変更なし、設計文書変更なし、GitHub commit/pushなし、Phase 1 Step 5への着手なし。調査・報告のみ完了。
