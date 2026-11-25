# Android対応 / Android support

[README.md](README.md) · [English guide](README.en.md)

**日本語** · [English](#english)

このリポジトリは既定でiPhone/iPad向けの素材を取得します。Android端末（`com.kms.worlddaistar` 2.31.3）で使う場合は、
セットアップ時に `--platform android` を指定してください。サーバーのコードは同じで、取得するカタログとアセットの platform
セグメント、アカウントの platform ラベル、端末向けセットアップページの内容だけが切り替わります。

**実機でのAndroid一式の検証は行っていません。** iOS側と同様、個人・家庭内LAN向けのプレビューです。
特に「端末側で証明書を信頼させる」工程はAndroidの制約があり、下記の[証明書](#android最大の壁証明書)を必ず読んでください。

## 何が切り替わるか

| 項目 | iOS（既定） | Android |
|---|---|---|
| 取得するカタログ | `production/<kind>/iOS/1.96.0/catalog_1.96.0.json.br` | `production/<kind>/Android/1.96.0/catalog_1.96.0.json.br` |
| 取得するアセット | `assets/<kind>/ios/...` | `assets/<kind>/android/...` |
| 譜面・静的素材・シナリオ | 共通（platform非依存の同じURL） | 共通 |
| マスターデータ | 共通（`2026-09-22/mastermemory_1790021136_1790021136.db`、SHA-256固定） | 共通 |
| アカウントの `platform` | `AppStore` | `Android` |
| セッションJWTの `pf`/`gv` | `AppStore` | `GooglePlay`（ゲームの `GameVersions` 列挙と同じ名前） |
| ダウンロードフォルダーの既定 | `data/` | `data-android/` |
| セットアップページ | iPhone/iPad・Safariの手順 | Android・WireGuard・CA証明書のインストール手順 |
| WireGuard設定ファイル名 | `private/WireGuard-ios.conf` | `private/WireGuard-android.conf` |

`--platform` は初回起動時に `private/start-options.json` へ保存されます。以降は
`uv run --locked python server.py start` だけで、Android環境として起動します。

1つの導入環境（フォルダー）が対応するのは1プラットフォームです。iOSとAndroidの両方で遊びたい場合は、
サーバーフォルダーを分けてそれぞれ `setup` してください（ポートが競合しないよう、同時に起動する場合は
`--port` / `--wg-port` / `--cert-port` を変えてください）。

## セットアップ

Docker Desktopを起動した状態で、サーバーフォルダーで実行します。

```sh
uv run --locked python server.py setup --platform android
```

- 取得先はiOSと同じ公式CDN（`assets-e.wds-stellarium.com`）です。Android用カタログは別ファイルで、SHA-256を固定しています。
- 未取得の状態でまず件数だけ確認したい場合は、次のコマンドでマスターとカタログだけ取得し、一覧を作れます。

```sh
uv run --locked python download_data.py --output data-android --platform android --metadata-only
```

現在のAndroid向け一覧は **37,487件**（2D 6,674 / 3D 18,078 / CRI 9,305 / 譜面・設定 2,012 / 静的素材 1,387 / シナリオ 30 / help.bin 1）です。
iOSと同じく、`assets/Notations/901`・`902`・`903`・`904`・`10172` 配下の30件は公式CDNが404を返します。
そこで止まった場合は `data-android/download-report.jsonl` を確認してから `--allow-missing` を使ってください。

空き容量の目安（約45 GB）と、中断後の再実行の扱いもiOSと同じです。

### 確認

```sh
uv run --locked python server.py doctor --platform android
```

`OK 2d-assets Android catalog` のように表示されれば、Android用カタログがインストール済みです。

上流の `routes/assets.py` は `/production/{kind}/{platform}/{version}/{filepath}` 形式で
Android と iOS の両方を扱う設計なので、バックエンド側の追加改修は不要です。配置が正しければ
`catalog_<ver>.json.br`（brotli再圧縮）・`catalog_<ver>.hash`（SpookyHash-128）・`*.bundle` が
そのまま配信されます。

### 起動

```sh
uv run --locked python server.py start --platform android
```

`Start-Windows.cmd` / `Start-Mac.command` は `server.py start` を実行するだけなので、
一度 `--platform android` で起動（またはセットアップ）しておけば、次回からはダブルクリックで同じAndroid環境が起動します。

## 端末側の準備

### 1. 対応版を入れる

Androidは **2.31.3（versionCode 494）** が必要です。3.0.0（versionCode 499）は未対応です。

3.0.0が入っている端末でダウングレードする場合、`adb install -r -d` は
`INSTALL_FAILED_VERSION_DOWNGRADE` になることがあります。特に `pm uninstall -k`（データ保持アンインストール）の後は、
Android側が「499のデータが残っている」と判断して494を拒否します。実務的には次の順になります。

1. 現在のAPK一式と外部データをPCへ退避する。
   ```sh
   adb -s SERIAL shell pm path com.kms.worlddaistar
   adb -s SERIAL pull "<表示されたbase.apkのパス>" ".\backup-3.0.0-base.apk"
   adb -s SERIAL pull "/sdcard/Android/data/com.kms.worlddaistar/files" ".\backup-3.0.0-files"
   ```
2. 3.0.0を通常のアンインストールで削除する（`-k` は付けない）。
3. 2.31.3を分割APKごとインストールする。
   ```sh
   adb -s SERIAL install-multiple -r ".\com.kms.worlddaistar.apk" ".\UnityDataAssetPack.apk" ".\config.arm64_v8a.apk"
   ```
4. 公式の連携ID・連携パスワードで引き継ぐ。
5. バージョンを確認する。
   ```sh
   adb -s SERIAL shell dumpsys package com.kms.worlddaistar | findstr /i "versionName versionCode"
   ```
   `versionName=2.31.3` / `versionCode=494` になればOKです。

署名が異なるAPKは上書きインストールできません。署名フィンガープリントが一致することを確認してから進めてください。
外部データ（`Android/data/.../files`）はアプリを削除すると端末側で使えなくなりますが、PCに退避した分は残ります。

### 2. WireGuardと証明書

セットアップページ（`private/setup.html`）にAndroid向けの手順とQRコードが表示されます。

1. 公式WireGuardアプリを入れ、QRコードからトンネルを作成して有効にします。
2. ページの証明書URL（既定 `http://PCのIP:8766/cert.cer`）を端末のブラウザで開いてダウンロードします。
3. 設定 → セキュリティとプライバシー → その他のセキュリティ設定 → 暗号化と認証情報 → 証明書をインストール → **CA証明書** からインストールします。
4. 「インストール済み証明書を表示」で、ページに表示された名前とSHA-256が一致することを確認します。

Windows側のファイアウォールは、READMEの家庭内LAN向け2ルール（TCP 8766 / UDP 51822、`-Profile Private -RemoteAddress LocalSubnet`）で足ります。

## Android最大の壁：証明書

**Android 7（API 24）以降、アプリはユーザーが追加したCA証明書を既定では信頼しません。**
信頼するのはシステムにプリインストールされたCAだけで、ユーザーCAを信頼させるにはアプリ側が
[network security configuration](https://developer.android.com/privacy-and-security/security-config) で明示的に許可する必要があります。
このゲームは targetSdk が新しいため、CA証明書をインストールしただけでは通信を信頼しない可能性があります。

まずは何も改造せずに試してください。ターミナルに

```
Game TLS connection failed for lb-api.wds-stellarium.com: ...
```

が出たら、端末側がローカルCAを信頼していない状態です。その場合の選択肢は次の3つです。

### A. まずそのまま試す（推奨する最初の一手）

WireGuard ON → CAインストール → ゲーム起動。これで通るなら追加作業は不要です。
サーバー側はAndroid用カタログとアセットを配信できるので、TLSが通れば以降はiOSと同じ流れです。

### B. root化した端末でシステム証明書ストアに入れる

Magisk / KernelSU が入っている端末なら、ユーザーCAをシステムストアへ載せるモジュールが使えます。
例：[NVISOsecurity/AlwaysTrustUserCerts](https://github.com/NVISOsecurity/AlwaysTrustUserCerts)、
[NCC Group の Conscrypt Trust User Certs](https://www.nccgroup.com/research/tool-release-magisk-module-conscrypt-trust-user-certs/)、
[pwnlogs/cert-fixer](https://github.com/pwnlogs/cert-fixer)。

- アプリを改造しないので署名は純正のままです。
- ブートローダーアンロックは端末のデータを初期化することがあり、Xperiaなどでは保証や一部機能に影響します。
- root検知でアプリが起動しない可能性もゼロではありません。先に「起動すること」を確認してください。

### C. APKに networkSecurityConfig を追加して再署名する

`AndroidManifest.xml` の `<application>` に `android:networkSecurityConfig="@xml/network_security_config"` を追加し、
`res/xml/network_security_config.xml` でゲームが使う3ドメインについてユーザーCAを信頼させます。

```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <domain-config cleartextTrafficPermitted="false">
    <domain includeSubdomains="false">lb-api.wds-stellarium.com</domain>
    <domain includeSubdomains="false">assets-e.wds-stellarium.com</domain>
    <domain includeSubdomains="false">lb-realtime.wds-stellarium.com</domain>
    <trust-anchors>
      <certificates src="system" />
      <certificates src="user" />
    </trust-anchors>
  </domain-config>
</network-security-config>
```

- 再署名すると署名フィンガープリントが変わります。**純正2.31.3のAPKは必ず別途保管してください。**
- 分割APK（base + UnityDataAssetPack + config.arm64_v8a）は apktool での往復が難しく、
  Asset Pack や Unity データの再パッケージで失敗しやすい構成です。可能ならBを優先してください。
- アプリ側の改変は自分の端末・自分の保存目的に限定してください。配布はしないでください。

### 切り分けの順番

問題を混ぜないために、この順で確認してください。

1. WireGuardが有効（トンネルON、他の保存用トンネルはOFF）
2. 端末のブラウザで `http://PCのIP:8766/cert.cer` がダウンロードできる → 通信とファイアウォールはOK
3. CA証明書をインストールし、名前とSHA-256が一致している
4. サーバーのターミナルに `Local server tunnel ready` が出ている
5. ゲーム起動 → ターミナルに `Game TLS connection failed` が出るか
   - 出る：TLS信頼の問題（上記B/C）
   - 出ないのに進まない：`logs/backend.log` と `uv run --locked python server.py doctor --platform android` を確認（素材不足やDBの問題）

## 保存の確認

iOSと同じ試験手順を使ってください。**ホーム → ソロプレイ → リザルト → ゲーム再起動** で進行が残っていれば保存できています。
確認が取れるまで、元のアカウントZIPや公式の連携情報は削除しないでください。

## Windows（PowerShell）でのコマンド

`C:\Yumesute` にリポジトリがある前提です。**1つのサーバーフォルダーが対応するのは1プラットフォームだけ**なので、
すでにiOS용으로セットアップ済みのフォルダーとは別に、Android用のフォルダーを用意してください。

```powershell
cd C:\Yumesute

# 0) 依存とPython 3.12（3.14が入っていても削除不要）
uv python install 3.12
uv run --locked python --version   # Python 3.12.x になればOK

# 1) まず件数だけ確認（マスターとカタログのみ・約90 MB）
uv run --locked python download_data.py --output data-android --platform android --metadata-only

# 2) 本取得＋準備＋起動（Docker Desktopを起動しておく）
uv run --locked python server.py setup --platform android

# 3) 既知の404（30件）だけで止まった場合
type data-android\download-report.jsonl | findstr /v "downloaded verified-existing"
uv run --locked python server.py setup --platform android --allow-missing

# 4) 確認
uv run --locked python server.py doctor --platform android

# 5) ファイアウォール（管理者PowerShell・家庭内LANのみ）
New-NetFirewallRule -DisplayName "Yumesute certificate" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8766 -Profile Private -RemoteAddress LocalSubnet
New-NetFirewallRule -DisplayName "Yumesute tunnel" -Direction Inbound -Action Allow -Protocol UDP -LocalPort 51822 -Profile Private -RemoteAddress LocalSubnet
```

2回目以降は Docker Desktop を起動して、`uv run --locked python server.py start` または
`Start-Windows.cmd` のダブルクリックだけで、Android環境として起動します
（プラットフォームは `private\start-options.json` に保存されています）。

端末側は、開いたセットアップページ（`private\setup.html`）のQRコードをWireGuardで読み取り、
ページに表示された証明書URLを端末のブラウザで開いてCA証明書をインストールします。

## English

This repository downloads iOS assets by default. For an Android device (`com.kms.worlddaistar` 2.31.3),
pass `--platform android` at setup time:

```sh
uv run --locked python server.py setup --platform android
uv run --locked python server.py doctor --platform android
uv run --locked python server.py start --platform android
```

The choice is stored in `private/start-options.json`, so later `server.py start` calls (and
`Start-Windows.cmd` / `Start-Mac.command`) reuse it. Only the platform segment of the catalog/asset URLs,
the account platform label (`Android` instead of `AppStore`, session `pf`/`gv` `GooglePlay`), the default
download folder (`data-android/`), the device setup page and the WireGuard file name change. The pinned
master data, Notations, static assets and scenes are shared, and the downloader still verifies every file
against pinned SHA-256 checksums. The Android plan currently enumerates 37,487 files; the same 30
`assets/Notations/{901,902,903,904,10172}` paths return HTTP 404 as on iOS.

**No Android device has been end-to-end verified.** The main obstacle is not the server: since Android 7
(API 24), apps do not trust user-installed CA certificates unless the app opts in through a
[network security configuration](https://developer.android.com/privacy-and-security/security-config).
Try the plain path first (WireGuard + user CA). If the terminal prints `Game TLS connection failed`,
either add the local CA to the system store on a rooted device (for example
[AlwaysTrustUserCerts](https://github.com/NVISOsecurity/AlwaysTrustUserCerts),
[Conscrypt Trust User Certs](https://www.nccgroup.com/research/tool-release-magisk-module-conscrypt-trust-user-certs/),
[cert-fixer](https://github.com/pwnlogs/cert-fixer)) or patch and re-sign the APK with the
`network_security_config` shown above. Keep the original, unmodified 2.31.3 APKs.

To downgrade from 3.0.0 (versionCode 499) to 2.31.3 (versionCode 494), back up the installed APKs and
`/sdcard/Android/data/com.kms.worlddaistar/files` first. `adb install -r -d` fails with
`INSTALL_FAILED_VERSION_DOWNGRADE` after a `pm uninstall -k` (data-keeping uninstall); a normal uninstall
followed by `adb install-multiple -r` of the split APKs works, then transfer with the official linking ID
and password.
