# Chat Handoff

新しいチャットでVOXEL HORIZON JAPANを続ける場合、最初にこのフォルダのREADMEと以下を読む:
1. 00_MASTER_CONTEXT.md
2. 01_PHASE_STATUS.md
3. 02_BUGFIX_LOG.md
4. 03_TEST_AND_QA_LOG.md
5. 04_ROADMAP_AND_OPEN_ITEMS.md
6. 05_CHANGELOG.md

## 最重要の注意
- 開発AIの報告とChatGPT独立検証を混同しない。
- P2はテスト報告があるが、実機・全シナリオの完了を意味しない。
- ChatGPT独立QAは102/2,088しか実行できず、全車正常の根拠にしない。
- 実機端末はREDMAGIC Astra。
- HOMURA外装、他23台、共有UI、セーブ等は許可なく変更しない。
- バックアップ/ブランチを許可なく削除しない。
- Arena.ai向け指示にGitHubへのpush/commitを含めない。
- P3ワールドサイズやスターター車変更など未決事項を勝手に確定しない。
- ユーザーは日本語での平易な説明を希望。Arena向けプロンプトは依頼されたときに完成形で作成する。

## GitHubバックアップ送信の既知の成功手順（2026-12-05）
Termuxから34.63MBのZIPをGitHubへ送る際、PATを使ったHTTPS pushは403で失敗したが、GitHub CLIのブラウザ認証で成功した。

再利用する基本手順:
1. `pkg install gh`
2. `gh auth login` → GitHub.com → HTTPS → Git operations認証Yes → Login with a web browser
3. ブラウザでGitHub認証を完了（ワンタイムコードはチャットに貼らない）
4. `gh auth status` でログイン状態を確認
5. `gh auth setup-git`
6. `git push origin VOXEL-HORIZON-JAPAN`

今回の成功コミットは `1ec838f`（HOMURA参考資料ZIP）。詳細は `05_CHANGELOG.md`。ZIPの送信後README追記コミットは `939736c`、本プロジェクトログ追記コミットは別途GitHub履歴を参照。
