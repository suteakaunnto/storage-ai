# VOXEL HORIZON JAPAN — Workspace整理バックアップ（2026-12-05）

このフォルダは、2026年12月5日に実施したArena.ai Workspace容量整理に伴うバックアップ保管場所です。

## 目的

Arena.ai WorkspaceからダウンロードしたZIPアーカイブと、今回の整理・検証に関する記録を保管します。

## 保管ファイル

- `homura-interior-references-20261202.zip` — HOMURA内装参考写真81枚と取得記録（34,626,403 bytes）
- `homura-interior-qa-history-20261202.zip` — HOMURA内装v1〜v3の過去QA資料
- `car-model-audit-history-20261202.zip` — 車体監査資料
- `p2-spinfix-archive-20261202.zip` — P2 Spinfix関連の過去資料
- `p2-quality-extra-screenshots-20261202.zip` — UI画面・旧タッチHUDのスクリーンショット

## Arena.ai側の検証報告

Arena.aiの完了報告によると、5つのZIPはすべて破損チェック、ファイル数・パス照合、展開後SHA-256照合に合格しています。

- 整理前Workspace：93.02 MB
- ZIPを含む整理後Workspace：77.06 MB
- ZIPをダウンロード後にWorkspaceから削除した場合の見込み：21.23 MB
- 最新バックアップとして保持：`backup/p2-quality-before/`
- 公式リリースMD5：`5a03c6da…`
- 実機確認用HTML MD5：`fce98b7e…`

この節はArena.ai側からの検証報告を転記したものです。

## 2026-12-05 GitHubアップロード記録

`homura-interior-references-20261202.zip` のGitHubへのpushが完了しました。

- リポジトリ：`suteakaunnto/storage-ai`
- ブランチ：`VOXEL-HORIZON-JAPAN`
- 保存先：`backups/2026-12-05-workspace-cleanup/homura-interior-references-20261202.zip`
- ファイルサイズ：34,626,403 bytes（約34.63 MB）
- ローカルでのZIP検査：`unzip -t` でエラーなし
- Gitコミット：`1ec838f` — `backup: add HOMURA interior reference archive`
- push結果：`03a6de3..1ec838f`、`VOXEL-HORIZON-JAPAN -> VOXEL-HORIZON-JAPAN`
- 認証方法：Termux上のGitHub CLI（`gh auth login`）によるブラウザ認証後、`gh auth setup-git` を実行してHTTPS push

PATを直接使ったpushは403で失敗しましたが、GitHub CLIのブラウザ認証に切り替えた後、上記コミットのpushに成功しました。

## 注意

- このアーカイブはゲーム本体や最新P2ソースの代替ではありません。
- 最新の復元用バックアップはArena.ai Workspace側の `backup/p2-quality-before/` です。
- このフォルダには、今回の整理で退避した参考画像・過去QA資料を保管します。


## 2026-12-05 Workspace ZIP退避・削除完了

Arena.ai側の完了報告によると、次の5つのZIPはGitHubへの外部バックアップ保存後、Arena.ai Workspace内の `download-archives/` から削除された。削除前に5ファイルすべてのファイル名と、作成時に記録されたSHA-256が一致することを確認したとの報告。

- `homura-interior-references-20261202.zip` — 34.63 MB
- `homura-interior-qa-history-20261202.zip` — 5.30 MB
- `car-model-audit-history-20261202.zip` — 6.10 MB
- `p2-spinfix-archive-20261202.zip` — 4.77 MB
- `p2-quality-extra-screenshots-20261202.zip` — 4.97 MB

GitHub保管先：`backups/2026-12-05-workspace-cleanup/`（本READMEと同じフォルダ）。Arena.ai側の削除報告では、5件のみ削除し、GitHub側のバックアップには変更を加えていない。

### Workspace容量の結果（Arena.ai報告）
- 削除直前：77.06 MB / 407 files
- 削除後：21.28 MB / 402 files
- 削減量：55.77 MB
- 整理開始前の93.02 MBからの累計削減：71.74 MB（約77%）

### 保護対象・保持物
- `backup/p2-quality-before/`：削除前後の照合で72/72 OKを維持。
- 公式版 `release/voxel-horizon.html`：MD5先頭 `5a03c6da…`、変更なしとの報告。
- 実機確認用 `release/voxel-horizon-p2-verification.html`：MD5先頭 `fce98b7e…`、変更なしとの報告。
- Workspace内に残したZIP：`release/voxel-horizon-source-v03.zip` と `backup/p2-quality-before/release/voxel-horizon-source-v03.zip`。
- `download-archives/README.md` と `manifests/` は削除・変更せず保持。READMEの記述更新は別途必要。

注：容量・ハッシュ照合・削除結果はArena.ai側の完了報告に基づく。ChatGPTがArena.ai Workspaceを直接走査して独立確認した値ではない。
