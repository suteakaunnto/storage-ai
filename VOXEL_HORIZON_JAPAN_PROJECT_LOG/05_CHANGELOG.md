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
