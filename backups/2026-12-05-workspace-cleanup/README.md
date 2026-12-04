# VOXEL HORIZON JAPAN — Workspace整理バックアップ（2026-12-05）

このフォルダは、2026年12月5日に実施したArena.ai Workspace容量整理に伴うバックアップ保管場所です。

## 目的

Arena.ai WorkspaceからダウンロードしたZIPアーカイブと、今回の整理・検証に関する記録を後から保管します。

## 受け入れ予定ファイル

以下はArena.ai側で作成・検証されたアーカイブです。ファイル本体は、ユーザーが後からアップロードする予定です。

- `homura-interior-references-20261202.zip` — HOMURA内装参考写真81枚と取得記録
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

この記録はArena.aiからの報告内容を転記したものであり、このGitHubフォルダにZIP本体がアップロードされるまでは、GitHub上でバックアップ保管が完了したことを意味しません。

## アップロード後の確認

ZIPを追加したら、可能な範囲で次を確認してください。

1. ファイル名とサイズ
2. ZIP破損チェック
3. ZIP内のファイル一覧
4. 同梱されたSHA-256 manifestがある場合は照合
5. 5つすべて揃っているか

ZIP本体は、ユーザーがアップロードするまで追加・生成・変更しないでください。

## 注意

- このアーカイブはゲーム本体や最新P2ソースの代替ではありません。
- 最新の復元用バックアップはArena.ai Workspace側の `backup/p2-quality-before/` です。
- このフォルダには、今回の整理で退避した参考画像・過去QA資料を保管します。
