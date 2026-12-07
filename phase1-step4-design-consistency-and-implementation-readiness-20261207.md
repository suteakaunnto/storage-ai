# Phase 1 Step 4 — 設計文書の整合性修正・実装前条件の確定（2026-12-07）

設計文書の修正・監査・記録のみ。**コード実装一切なし。** Step 2の10設計文書をStep 3監査結果と照合し、矛盾を解消、実装前条件を確定。

## 1. 作業目的
- Step 3「最終アーキテクチャ監査」で指摘された設計文書の矛盾を解消。
- 段階的実装に必要な実装前条件を設計文書に追記・確定。
- 実装へ進んでもP2を破壊しない設計条件を矛盾なく確定。
- **コード実装、ゲーム本体変更、機能追加、リファクタリングは一切行わない。**

## 2. 作業前のファイル構成
- **P2正典ソース**：`src/js/` 36ファイル（P2 27＋P3試作9）。
- **ビルドスクリプト**：`tools/build.py`、`tools/build_500m.py`。
- **公式版HTML**：`release/voxel-horizon.html`（MD5 `b711cdfe7912baa5c5cb9b5f236adc55`）。
- **Step 2設計文書**：10文書（`docs/phase1-step2-*-20261207.md`）全て存在確認。
- **Step 3監査報告書**：`docs/phase1-step3-final-architecture-audit-20261207.md`。
- **ハッシュ基準**：`docs/phase1-step2-baseline-hashes-after.json`（46ファイル）。

## 3. 修正対象文書一覧
| 文書 | 修正内容 |
|---|---|
| `phase1-step2-physics-contract-20261207.md`（文書4） | resetSpotを「任意（存在時に使用、フォールバック付き）」に統一（表・3.1・3.2・3.3節） |
| `phase1-step2-risks-migration-20261207.md`（文書9） | ロードマップの大框フェーズと6ステップの対応関係を明記。必須モジュール未定義時の明示的復旧（未確認）を新規追記 |
| `phase1-step2-audit-results-20261207.md`（文書10） | 6ステップ実装順序と大框フェーズ対応を新規記載。resetSpot必須性記述を文書4と統一 |
| `phase1-step2-chunk-rendering-20261207.md`（文書6） | 7状態の遷移条件・終了条件を詳細化。Chunk/Worker実装前条件（実装区分含む）を追記 |
| `phase1-step2-architecture-20261207.md`（文書3） | WorldFactory実装前条件（st.world/st.track/scene.remove/disposeの責務分担）を追記。Scene↔Drive案Aを基本方針として確定 |
| `phase1-step2-dependency-audit-20261207.md`（文書2） | VH.Blocks/CONFIG/State分離の実装前条件（4.1・4.2節）を追記 |

## 4. Physics Contract修正前後の比較
| 項目 | 修正前（Step 2） | 修正後（Step 4） |
|---|---|---|
| 表のresetSpot必須列 | ✅（必須） | ⚠任意（存在時に使用） |
| 3.1節「必須契約」 | ground/contact/**resetSpot** | ground/contact（resetSpot除外） |
| 3.2節「任意フィールド」 | heightAt/blockAt | **resetSpot**（存在時に使用、フォールバック付き）/heightAt/blockAt |
| 3.3節「返却オブジェクト必須フィールド」 | resetSpotを必須記載 | resetSpotは任意（存在時のフィールドとして記載） |
| 文書10の記述 | 必須契約：ground/contact/resetSpot | 必須契約：ground/contact。任意：resetSpot（存在時に使用）/heightAt/blockAt |

**判定：CONTRACT_CONFIRMED。** 実コード（210:529）でresetSpotは存在チェック付き。ground/contactは必須、heightAt/blockAtは任意。文書4・文書10で一貫。

## 5. ロードマップ修正前後の比較
| 項目 | 修正前 | 修正後 |
|---|---|---|
| 文書9の移行ステップ | 大框フェーズ0〜4のみ | 大框フェーズ0〜4を維持＋6ステップとの対応表を追記 |
| 文書10の実装提案 | 6ステップのみ（编号不一致の懸念） | 6ステップを維持＋大框フェーズ対応表（6.5節）を追記 |
| ステップ番号の矛盾 | 文書9（0-4）と文書10（1-6）でずれ | 対応関係を明示（フェーズ2=ステップ1-4、フェーズ3-4=ステップ5-6） |
| 6ステップの内容 | Step 3提案どおり | 変更なし（勝手に変更しない） |

**6ステップ（承認後のみ実行）**：1.P3試作VH.Blocks/CONFIG/State分離 → 2.Scene↔Drive循環依存解消 → 3.ChunkManager正式化 → 4.VH.World正式化 → 5.Save独立化 → 6.REDMAGIC Astra実測。

## 6. WorldFactory実装前条件（文書3）
> **重要**：`st.world`の変更 / `st.track`の再生成 / `scene.remove()` / Geometry/Materialの`dispose()`は別々の処理。

| 処理 | 責務 | 現状 | 実装前条件 |
|---|---|---|---|
| `st.world`変更 | コントラクトオブジェクト | enter時のみ設定、走行中固定 | 走行中に切り替えない |
| `st.track`再生成 | 地形メッシュ | 240:215-221で再生成 | 再生成前に古いtrackを除去 |
| `scene.remove()` | シーングラフ除去 | 240:98,219で実施 | 除去後のメモリ解放は別処理 |
| `dispose()` | GPUメモリ解放 | **240_driveでは確認できない** | 明示的disposeを実装（500_meshの流用） |

**実装前条件**：createWorld()実行時例外時のTestTrackフォールバック、TestTrack安全復帰条件、車両・物理・Scene不整合防止、古いWorldの明示的dispose、二重破棄防止、初期化途中失敗時のロールバック。**現状は未確認/未実装の項目あり。**

## 7. Chunk/Worker実装前条件（文書6）
**7状態の遷移条件・終了条件を詳細化。** UNLOADED/QUEUED/GENERATING/READY/ACTIVE/EVICTING/FAILEDの全遷移を表化。

**実装区分の明確化：**
- **実装済み**：Transferable（500_mesh:171）、dispose（500_mesh:222/235/254）、距離超過破棄、Blob Worker生成。
- **設計済み（未実装）**：7状態の明示的状態遷移機、生成中キャンセル、古い結果破棄、重複生成防止、Workerクラッシュ時再試行、タイムアウト、再試行上限、低メモリ縮退。
- **未確認**：500_meshのonmessage詳細、terminateの異常時復旧。
- **未検証**：モバイル全性能（実機未計測）。

## 8. Scene↔Drive循環依存の実装前条件（文書3）
**基本方針：案A。** Scene→Drive呼出方向は維持。Drive→Scene内部参照を公開API経由に。
- 変更対象は最小限（SceneにAPI追加＋Driveの内部参照をAPI化）。
- P2の呼出順序・動作を維持。
- **P2回帰13項目を必須テスト**（VERDICT PASSが必須）。
- **未検証**：API化後のP2回帰（未実施）。

## 9. P2/P3境界の保護条件（文書2）
- P2の`VH.Blocks`/`VH.CONFIG`/`VH.State`は破壊しない。
- P3側は`VH.P500Blocks`/`VH.P3_CONFIG`等の独立名前空間を使用。
- `build.py`のP3_PROTOTYPE除外リストを維持。
- P2ビルドの変更前後差分を検証（27ファイル＝公式版一致）。

## 10. オープンワールド仕様の維持確認（文書7）
**凍結中の仕様は縮小・削除なし。** 12km×12km / GUNMA EMPIRE / 現代日本風架空地域 / SF・サイバーパンク非該当 / 160km+ / 40本+ / 市街地・郊外・山岳・峠道 / 1mボクセル / 64mチャンク / 8m/16m LOD / Greedy Meshing / Worker / 非同期生成 / メモリ解放 / オリジナル榛名・秋名モチーフ峠道。NPC/交通/経済/イベントはP4以降。**今回ワールド本体は作成しない。**

## 11. 実装済み/設計済み/未実装/未検証の一覧
| 区分 | 項目 |
|---|---|
| **実装済み** | P2物理コントラクト（ground/contact）、WorldFactory存在チェック・二重初期化防止、buildScene try/catch、scene.remove、TestTrackフォールバック（未定義時）、Transferable、dispose、距離超過破棄、P2のlocalStorage保存（2箇所） |
| **設計済み（未実装）** | 7状態明示遷移機、生成中キャンセル、重複生成防止、Workerクラッシュ再試行、タイムアウト、再試行上限、低メモリ縮退、案AのAPI化、VH.P500Blocks分離、VH.P3_CONFIG分離、Saveモジュール独立化、ベストタイム保存 |
| **未確認** | createWorld()実行時例外時のTestTrackフォールバック、240_driveの明示的dispose、部分生成Geometryクリーンアップ、必須モジュール未定義時の明示的復旧、500_meshのonmessage詳細 |
| **未検証** | モバイル全性能（FPS/RAM/GPU/生成時間/Worker数/長時間メモリ/低メモリ復旧）、API化後のP2回帰、REDMAGIC Astra実機検証、GHA実行 |

## 12. 作業前後ハッシュ比較
| 比較対象 | 結果 |
|---|---|
| 実装コード46ファイル（Step 3基準 vs 現在） | **46ファイル全一致（変更0）** |
| P2正典ソース（src/js P2 27ファイル） | 変更なし |
| P3実装ソース（500系9ファイル） | 変更なし |
| ビルドスクリプト（build.py / build_500m.py） | 変更なし（ハッシュ一致） |
| P2公式HTML（MD5） | `b711cdfe...` **不変** |

**設計文書（6件）はStep 4で修正（許可された変更）。実装コードと公式HTMLは完全一致。**

## 13. P2公式版HTMLのMD5比較
- **作業前**：`b711cdfe7912baa5c5cb9b5f236adc55`
- **作業後**：`b711cdfe7912baa5c5cb9b5f236adc55`
- **結果**：**不変（一致）。**

## 14. 変更ファイル一覧
**実装コード・公式HTML：0件変更。**
**設計文書（許可された変更）：6件**
1. `docs/phase1-step2-physics-contract-20261207.md`
2. `docs/phase1-step2-risks-migration-20261207.md`
3. `docs/phase1-step2-audit-results-20261207.md`
4. `docs/phase1-step2-chunk-rendering-20261207.md`
5. `docs/phase1-step2-architecture-20261207.md`
6. `docs/phase1-step2-dependency-audit-20261207.md`

**新規作成**：本報告書 `docs/phase1-step4-design-consistency-and-implementation-readiness-20261207.md`

## 15. Step 3未解決事項の分類
| 項目 | 分類 | 反映先 |
|---|---|---|
| resetSpotの必須性矛盾 | **反映済み（設計上）** | 文書4（表・3.1・3.2・3.3）、文書10 |
| ロードマップのステップ番号ずれ | **反映済み（設計上）** | 文書9（対応表）、文書10（6.5節） |
| createWorld実行時失敗時のTestTrackフォールバック | **反映済み（設計上）** | 文書3（実装前条件1-2） |
| 古いWorldのGeometry/Material明示dispose | **反映済み（設計上）** | 文書3（実装前条件4-5） |
| World初期化失敗時の不整合防止 | **反映済み（設計上）** | 文書3（実装前条件3） |
| Scene↔Drive循環依存の解消（案A） | **反映済み（設計上）** | 文書3（4節） |
| Chunk 7状態の遷移条件 | **反映済み（設計上）** | 文書6（遷移条件表） |
| Worker生成失敗/クラッシュ/タイムアウト | **反映済み（設計上）** | 文書6（実装前条件1-3） |
| 生成中キャンセル/古い結果破棄/重複防止 | **反映済み（設計上）** | 文書6（実装前条件4-6） |
| 再試行上限/メモリ解放/低メモリ縮退 | **反映済み（設計上）** | 文書6（実装前条件7-10） |
| P2/P3名前空間分離（VH.Blocks/CONFIG） | **反映済み（設計上）** | 文書2（4.1・4.2実装前条件） |
| 必須モジュール未定義時の明示的復旧 | **反映済み（設計上）** | 文書9（1.10・未確認と明記） |
| モバイル全性能の実測 | **未確認（実機なし）** | —（実装フェーズで実測） |
| GHA実行 | **未確認（実行不可）** | — |
| REDMAGIC Astra実機検証 | **未確認（実機なし）** | — |

## 16. 残っているリスク
1. **createWorld()実行時例外時のフォールバックが未実装**：現状は存在チェックのみ。実装時にtry/catch＋TestTrackフォールバックを確定する必要。
2. **240_driveの明示的disposeが未確認**：scene.removeのみでGPUメモリ解放は別処理。明示的disposeを実装する必要。
3. **必須モジュール未定義時の明示的復旧が未確認**：現状は明示的チェックなし。TypeErrorで起動失敗の可能性。
4. **Chunk 7状態の明示的遷移機が未実装**：距離超過破棄などの簡易管理は実装済みだが、明示的状態機は設計案。
5. **モバイル全性能が未計測**：REDMAGIC Astra実機なし。達成を宣言しない。
6. **Scene↔Drive案AのAPI化が未実装**：P2回帰13項目の再実施が実装時に必須。
7. **Step 2最終報告書（10文書外）にresetSpot旧記述が残存**：過去の報告書として保持。10設計文書は整合済み。最終報告書は過去の記録であり、以降の実装は10設計文書を正本とする。

## 17. 最終判定

### **READY_WITH_CONDITIONS**

**根拠**：
- 10設計文書の矛盾（resetSpot必須性・ロードマップ番号）を解消・統一。
- Step 3の未解決事項のうち、設計で対応可能な項目は全て実装前条件として文書に反映済み。
- 実装コード46ファイル・公式HTML MD5が作業前後で完全一致（変更0）。
- P2保護条件を満たし、段階的実装への設計条件が矛盾なく確定。

**条件**（実装前に必要）：
1. createWorld()実行時例外時のTestTrackフォールバック・明示的dispose・必須モジュール未定義時の復旧について、実装または設計確認。
2. Chunk 7状態の明示的遷移機・キャンセル・再試行を実装。
3. Scene↔Drive案AのAPI化時にP2回帰13項目を実施。
4. モバイル実機（REDMAGIC Astra）での計測を実装フェーズで実施（未計測は達成済みとしない）。

## 18. 次の作業に必要なユーザー承認事項
1. **実装ロードマップ（6ステップ）の承認**：1.P3試作分離 → 2.循環依存解消 → 3.ChunkManager → 4.VH.World → 5.Save独立化 → 6.REDMAGIC実測。
2. **未確認項目の実装前確認の承認**：createWorld失敗時フォールバック・明示的dispose・必須モジュール未定義時復旧の確認または実装。
3. **実装フェーズへの進出承認**：Step 4完了報告書の承認を待って、次フェーズ（実装）を開始。

---

## 【必須明記】
- **今回コード変更：0**（実装コード・HTML・CSS・JS・ビルドスクリプト）
- **P2公式版変更：0**（MD5 `b711cdfe7912baa5c5cb9b5f236adc55` 不変）
- **P2正典ソース変更：0**（src/js P2 27ファイル）
- **P3実装ソース変更：0**（500系9ファイル）
- **設計文書修正：6件**（文書2・3・4・6・9・10）
- **設計文書新規作成：1**（本Step 4完了報告書）
- **実装開始：未承認**
- **次の作業：ユーザーの承認待ち**

**Step 4完了により作業を停止。Phase 1 Step 5やP3実装には進まない。ユーザーの明示的な承認を待つ。**
