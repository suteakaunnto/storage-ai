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
