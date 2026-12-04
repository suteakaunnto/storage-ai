# GitHub画像整理監査（2026-12-04）

## 対象
- リポジトリ: `suteakaunnto/storage-ai`
- 対象ブランチ: `VOXEL-HORIZON-JAPAN-cleanup`
- 基準コミット: `f1fb8c01051d5659feb8a160fc94735b82306099`
- 全ファイル: 192
- 画像ファイル: 167
- 全ファイル容量: 62.49 MiB
- 画像容量: 57.64 MiB

## 画像の分類（件数）
- 参考画像・資料（ref01〜ref14）: 81
- 内装QA画像（00〜19、door、LOD等）: 42
- 画面スクリーンショット: 15
- 車両ビュー画像: 6
- レビュー画像: 12
- 名前が自動生成された画像: 11

## 同一Blob（完全一致）候補
- 03_doors_a_closed.png = 03_doors_e_reclosed.png

完全一致候補も、HTML・Markdown・JSON・QAスクリプトからの参照を調べるまでは削除しない。

## 保護対象
- `ref01〜ref14` の実車・カタログ参考画像。制作根拠のため原則保持。
- `00_summary_sheet.png` と `01-before-after-comparison.jpg`、`03-doors-and-mirrors-verification.jpg`、`04-responsive-mobile-tablet-pc.jpg` などのまとめ・比較資料。
- 最新のUI確認スクリーンショット `Screenshot_20261204-120335.png`、`Screenshot_20261204-121331.png`。
- ゲーム本体、ソース、ZIP、メインプロンプト、バックアップ、テスト記録。

## 整理方針
1. 参照元を調べ、実行時に必要な画像と制作資料を分離する。
2. まとめ画像に完全収録され、参照もされていない個別QA画像を削除候補にする。
3. 重複スクリーンショット・古い中間画像は内容を目視確認してから候補化する。
4. 参考画像は勝手に削除しない。不要と判断する場合も一覧を作り、由来と用途を確認する。
5. 実行時に読み込む画像のパスを変える場合は、コード・HTML・JSONの参照先も同じコミットで更新し、起動テストする。
6. この整理用ブランチで検証し、元の `VOXEL-HORIZON-JAPAN` ブランチには検証完了まで反映しない。

## 全画像一覧
- `00_summary_sheet.png` — 1228.2 KiB
- `01-before-after-comparison.jpg` — 356.2 KiB
- `01-bonnet-before-after.jpg` — 816.4 KiB
- `01_driver_door_open.png` — 298.1 KiB
- `02-bonnet-24cars-cross-sections.png` — 757.2 KiB
- `02-bonnet-transverse-cross-sections.png` — 261.3 KiB
- `02-homura-bonnet-5-cross-sections.png` — 352.9 KiB
- `02-transverse-cross-sections.png` — 314.0 KiB
- `02_passenger_door_open.png` — 316.1 KiB
- `03-doors-and-mirrors-verification.jpg` — 499.2 KiB
- `03-hachi-front.jpg` — 34.4 KiB
- `03-homura-lod-and-mechanisms.jpg` — 298.0 KiB
- `03_doors_a_closed.png` — 269.2 KiB
- `03_doors_b_slight.png` — 269.8 KiB
- `03_doors_c_half.png` — 275.2 KiB
- `03_doors_d_full.png` — 280.7 KiB
- `03_doors_e_reclosed.png` — 269.2 KiB
- `03_doors_f_independent.png` — 278.1 KiB
- `04-responsive-mobile-tablet-pc.jpg` — 345.0 KiB
- `04-tires-and-wheel-arches.jpg` — 357.8 KiB
- `04_dashboard.png` — 254.2 KiB
- `05_meter_closeup.png` — 188.2 KiB
- `06_steering_closeup.png` — 348.4 KiB
- `08_seat_side.png` — 210.0 KiB
- `09_seat_back.png` — 199.6 KiB
- `10_center_console.png` — 257.0 KiB
- `11-lod-all-stages-sheet.jpg` — 139.1 KiB
- `11_shifter_handbrake.png` — 290.0 KiB
- `12_pedals_footwell.png` — 190.1 KiB
- `13_door_card_driver.png` — 203.5 KiB
- `13_door_card_passenger.png` — 148.7 KiB
- `14_headliner_mirror.png` — 120.9 KiB
- `15_rear_storage.png` — 222.1 KiB
- `16_driver_view.png` — 289.1 KiB
- `17_through_rear_glass.png` — 247.3 KiB
- `17_through_window_driver.png` — 235.9 KiB
- `17_through_windscreen.png` — 346.2 KiB
- `18_lod_a_near.png` — 253.0 KiB
- `18_lod_b_mid.png` — 145.4 KiB
- `18_lod_c_far.png` — 113.8 KiB
- `18_lod_d_hidden.png` — 89.3 KiB
- `19_interior_disabled.png` — 274.1 KiB
- `33BYhYuYZ0X7LXePwCNfbbf2CcBY_GkempbPdFsF_PFORlIAciDCZiyQE8FS_L1JgnARWFoHsoX1QqAUtA0veXQv9twckNlh7mkTwjz9gezmyI7TPIO1u0eic86kaNUE5zfTzgybBmXfoqVXILQPD_rLiSFFESCJmi3TZ1ydDvekq3OyjCNfhNFptaeyFrW0.jpg` — 85.2 KiB
- `7NFeOC9qoAh71zdTPB3nLkO5CIffuQ-GtFUMLTPUJ01AuDD0GMgPI9VSzCKvRrCrA4EF7ju0ivH5RUDs0lCxJQi4Xz8gtRUV_fFyMQuyBkhTs6i2BmyJwovkvlFJ6K3CBmEb8P-NIESAKlCFf2WxDaJZYT6YMITFQwmhTBGb029ckxtuJeskrfcJSva0rZzZ.jpg` — 43.5 KiB
- `AbsllEV_YSibG-OZfnlGzGODVZCXv86JOJy5SGtcAb0pjG2P0ZtkJGwZFjiB_0h46-CXmbzv71W666aBUr9Xt1ZhyZ-JDL5HxG9wxZRuIKDy108kWf-Ge6FFXVqBq_CsZicnIHaBZwlX9-erDDU-sqQaSggSzjOEpDhimfMsciUuK4nwse1Nicq5IXysumf1.jpg` — 149.6 KiB
- `CaYfVPGjy-al5-oZdJA21JjDd2K5pM2zzKRnvGMRn9zmURhAiVfNRt-5Mgo-iJUn8Pvv7GOv5gpNNdvVk8m3IcXXOzf25xz7CaiuzOy1SAs5SGcEEoADn1uANZttqcamA1rOpy70qSYAMPeCJqZCOmxQOBK4DIWnEgLNXTfa7702y1yyoZY8c60pZNhNIAIg.jpg` — 133.5 KiB
- `NXFOQ6tWk7FABkJJD_StqriqaQy3KERGcTnJacXA-dAqLaMWBHbii685FnmBdKqhGJ1U3dBpIlnlyj2YKfCEEEtbyw56efEv-Pbh7VEq8XfBqu7BX-4DkHAduXFL-P7YeVQCsyfQ9POG3XQmyrtzw_ptGHRjwIR0hSsylyotCjZp6bgKOcMU6PY8KdpjwN7H.jpg` — 39.3 KiB
- `PKhb_3EESCryMA5U4bdDBs4UiqtOmxS5cLY_Yly7gXVXFj1UELZvRBOY3r1hJHnBZMAZLbaooWCeNRK6Gp5ENiRjPNVraE5cSWMzdPzQRQSy9SmdOsgQ5za5S89HBn492hDmRrFYSlLV59MpA9Y-naVZkqJ-3tCtynroNCItIg7kcix1zC7TE5fmLcZkZ4_Y.jpg` — 55.8 KiB
- `SaMg7Rr5MT6Ke8wjvEfihqLUuCpFOFqDYxLJF9c_YmeP4kRAljNB40EJPJ6Gru_iV6pPtQ4wXEJ77Wyn_EHOTjHJTiIFYgw-0PmpVU3vRMvnm_qqNDURC5kWnj-PQW8S9akWAn4WzNDx1JsHflcxCck9Sms0TXJSCMZhYgvAlTpmRgUMFZsju8bq1B3nUmLN.jpg` — 189.5 KiB
- `Screenshot_20261202-214515.png` — 383.2 KiB
- `Screenshot_20261203_230926.jpg` — 696.9 KiB
- `Screenshot_20261203_231107.jpg` — 1189.8 KiB
- `Screenshot_20261203_231349.jpg` — 923.5 KiB
- `Screenshot_20261204-120335.png` — 609.9 KiB
- `Screenshot_20261204-121331.png` — 486.4 KiB
- `VOXEL HORIZON JAPAN/review-01.jpg` — 190.9 KiB
- `VOXEL HORIZON JAPAN/review-02.jpg` — 176.8 KiB
- `VOXEL HORIZON JAPAN/review-03.jpg` — 175.3 KiB
- `VOXEL HORIZON JAPAN/review-04.jpg` — 170.9 KiB
- `VOXEL HORIZON JAPAN/review-05.jpg` — 171.6 KiB
- `VOXEL HORIZON JAPAN/review-06.jpg` — 169.6 KiB
- `VOXEL HORIZON JAPAN/review-07.jpg` — 190.0 KiB
- `VOXEL HORIZON JAPAN/review-08.jpg` — 188.2 KiB
- `VOXEL HORIZON JAPAN/review-09.jpg` — 187.2 KiB
- `VOXEL HORIZON JAPAN/review-10.jpg` — 165.5 KiB
- `VOXEL HORIZON JAPAN/review-11.jpg` — 184.3 KiB
- `VOXEL HORIZON JAPAN/review-12.jpg` — 176.7 KiB
- `gqeRXw4ccnO7Q0f0R45EnoSkjDtJOKWEY2HEJ9AKMcNqN7eZQN2voXPRRYt95XrUKwUEEpTG6mbYZ3ix-uxavmZ1xzexxqLs8NYGSVqSDYAhvfpaismR19CyO5llXQcgnPUa02wP2tSo7Uw7Fx33QWM3VLZvC1AcLh05YGHaXi8FrGLs3DRcE_PcEMMh6Qr_.jpg` — 81.5 KiB
- `nf1T_4I548Arx_TJfix0gLk4yRZUd0TXYky5lX0L-ikOkn7QP8X20XDRMDabSUA5UEl5ovzlkt1EW8xb4IHKTs_yyXsqNvfwJloE2KWBjv1Nevu4ANLyZoCSnQl74Y4eGzkS2dyxfCeXPYKkmI5yH3sgxUOONS9XI6dmxlCBgxfAebukl1x4_16SxSAb3xlO.jpg` — 79.7 KiB
- `ref01_dashboard.jpg` — 138.5 KiB
- `ref02_meter_area.jpg` — 389.5 KiB
- `ref03_center_console.jpg` — 463.3 KiB
- `ref04_door_trim.jpg` — 287.8 KiB
- `ref05a_spirit_r_catalogue_pdf_page01.jpg` — 507.2 KiB
- `ref05a_spirit_r_catalogue_pdf_page02.jpg` — 1198.9 KiB
- `ref05a_spirit_r_catalogue_pdf_page03.jpg` — 1199.8 KiB
- `ref05a_spirit_r_catalogue_pdf_page04.jpg` — 1211.0 KiB
- `ref05a_spirit_r_catalogue_pdf_page05.jpg` — 981.4 KiB
- `ref05a_spirit_r_catalogue_pdf_page06.jpg` — 939.7 KiB
- `ref05a_spirit_r_catalogue_pdf_page07.jpg` — 1044.7 KiB
- `ref05a_spirit_r_catalogue_pdf_page08.jpg` — 964.8 KiB
- `ref05a_spirit_r_catalogue_pdf_page09.jpg` — 913.8 KiB
- `ref05a_spirit_r_catalogue_pdf_page10.jpg` — 799.0 KiB
- `ref05a_spirit_r_catalogue_pdf_page11.jpg` — 1023.1 KiB
- `ref05a_spirit_r_catalogue_pdf_page12.jpg` — 493.6 KiB
- `ref05b_mazda_newsroom_2002_01.jpg` — 28.2 KiB
- `ref05c_erix7_fd02_01.jpg` — 15.2 KiB
- `ref05c_erix7_fd02_02.jpg` — 14.7 KiB
- `ref05c_erix7_fd02_03.jpg` — 14.5 KiB
- `ref05c_erix7_fd02_04.jpg` — 14.0 KiB
- `ref05c_erix7_fd02_05.jpg` — 13.8 KiB
- `ref05c_erix7_fd02_06.jpg` — 14.9 KiB
- `ref05c_erix7_fd02_07.jpg` — 16.5 KiB
- `ref05c_erix7_fd02_08.jpg` — 14.3 KiB
- `ref05c_erix7_fd02_full_01_spirit-r-a.jpg` — 184.2 KiB
- `ref05c_erix7_fd02_full_02_spirit-r-b.jpg` — 194.8 KiB
- `ref06_pedals_footwell.jpg` — 204.7 KiB
- `ref07_rhd_cockpit.jpg` — 50.1 KiB
- `ref08_rear_cargo_2seater.jpg` — 547.4 KiB
- `ref09_shift_handbrake.jpg` — 1034.5 KiB
- `ref10_meter_closeup.jpg` — 554.7 KiB
- `ref11_rhd_door_card_01.jpg` — 749.8 KiB
- `ref11_rhd_door_card_02.jpg` — 533.8 KiB
- `ref11_rhd_door_card_03.jpg` — 955.9 KiB
- `ref11_rhd_door_card_04.jpg` — 1245.4 KiB
- `ref11_rhd_door_card_05.jpg` — 866.5 KiB
- `ref11_rhd_door_card_06.jpg` — 718.8 KiB
- `ref11_rhd_door_card_07.jpg` — 841.2 KiB
- `ref11_rhd_door_card_08.jpg` — 806.4 KiB
- `ref12_erix7_rx7int_01.jpg` — 51.2 KiB
- `ref12_erix7_rx7int_02.jpg` — 8.9 KiB
- `ref12_erix7_rx7int_03.jpg` — 39.3 KiB
- `ref12_erix7_rx7int_04.jpg` — 8.0 KiB
- `ref12_erix7_rx7int_05.jpg` — 33.7 KiB
- `ref12_erix7_rx7int_06.jpg` — 9.5 KiB
- `ref12_erix7_rx7int_07.jpg` — 11.6 KiB
- `ref12_erix7_rx7int_08.jpg` — 36.3 KiB
- `ref12_erix7_rx7int_fd_15_96dash.jpg` — 51.6 KiB
- `ref12_erix7_rx7int_fd_16_01RZdash.jpg` — 91.5 KiB
- `ref12_erix7_rx7int_fd_17_2001FDBathRdash.jpg` — 120.3 KiB
- `ref12_erix7_rx7int_fd_18_2001FDBathRdetl.jpg` — 93.6 KiB
- `ref12_erix7_rx7int_fd_19_SpiritRdash.jpg` — 111.4 KiB
- `ref12_erix7_rx7int_fd_20_SpiritRinstr.jpg` — 78.3 KiB
- `ref12_erix7_rx7int_fd_21_SpiritRtypCinstr.jpg` — 79.7 KiB
- `ref12_erix7_rx7int_fd_38_93fe3int.jpg` — 223.4 KiB
- `ref12_erix7_rx7int_fd_39_94fe6int.jpg` — 204.2 KiB
- `ref12_erix7_rx7int_fd_40_94FDdoor.jpg` — 78.9 KiB
- `ref12_erix7_rx7int_fd_41_01RZint.jpg` — 110.3 KiB
- `ref12_erix7_rx7int_fd_42_01RZint2.jpg` — 97.5 KiB
- `ref13_nengun_1991_brochure_01.jpg` — 178.4 KiB
- `ref13_nengun_1991_brochure_02.jpg` — 288.7 KiB
- `ref13_nengun_1991_brochure_03.jpg` — 463.4 KiB
- `ref14_carphotographers_gallery_01.jpg` — 185.8 KiB
- `ref14_carphotographers_gallery_02.jpg` — 39.4 KiB
- `ref14_carphotographers_gallery_03.jpg` — 446.9 KiB
- `ref14_carphotographers_gallery_04.jpg` — 696.1 KiB
- `ref14_carphotographers_gallery_05.jpg` — 508.2 KiB
- `ref14_carphotographers_gallery_06.jpg` — 1109.3 KiB
- `ref14_carphotographers_gallery_07.jpg` — 683.8 KiB
- `ref14_carphotographers_gallery_08.jpg` — 462.6 KiB
- `ref14_carphotographers_gallery_09.jpg` — 531.1 KiB
- `ref14_carphotographers_gallery_10.jpg` — 582.6 KiB
- `ref14_carphotographers_gallery_11.jpg` — 941.4 KiB
- `ref14_carphotographers_gallery_12.jpg` — 506.1 KiB
- `ref14_carphotographers_gallery_13.jpg` — 471.3 KiB
- `ref14_carphotographers_gallery_14.jpg` — 1005.0 KiB
- `ref14_carphotographers_gallery_15.jpg` — 353.3 KiB
- `ref14_carphotographers_gallery_16.jpg` — 567.5 KiB
- `ref14_carphotographers_gallery_17.jpg` — 352.3 KiB
- `ref14_carphotographers_gallery_18.jpg` — 50.8 KiB
- `view-01-front.jpg` — 41.9 KiB
- `view-03-left-side.jpg` — 38.0 KiB
- `view-05-rear34.jpg` — 49.9 KiB
- `view-06-rear.jpg` — 37.7 KiB
- `view-07-top.jpg` — 39.2 KiB
- `view-08-low-angle.jpg` — 40.1 KiB
- `yLFyCOmslhID8M6uyqWn8_HhaXQLe8XwzT5hMmFfncmosTY_CuF4RBIu_SdPeiALcuDwdB3GrBVnTx5WZ2Tj-xbQyzlPZd3SpCTB7Hk25cx5yGK-gKCiFO405jk8IV0y4drJBYNLA8UeYTAR7_Qu9XISRJva6XFLk7u2Gs-JGSqsjMtLX9vFy8It2434jnMu.jpg` — 117.5 KiB
- `ya2-pgy1qn2FoKFLBn9GxneRdY9iSgawR78fiRgsViYBvD2eoui172Q_-6Qg-yGVLQ-zO2ZA2ADMn3ih0tCTpIs31L9f0HaxOawvoIR2bwbhikDgoW_iwW63h748GmFtUQwJNrju8wGupBjAcWYJAWJCcMNqeIcQRO2xqT2P5G5l_wTp3N8nmKr41drbTc8m.jpg` — 230.8 KiB
- `スクリーンショット 2026-12-03 092958.png` — 392.5 KiB
- `スクリーンショット 2026-12-03 093236.png` — 513.0 KiB
- `スクリーンショット 2026-12-03 093243.png` — 633.5 KiB
- `スクリーンショット 2026-12-03 125307.png` — 480.8 KiB
- `スクリーンショット 2026-12-03 125647.png` — 370.9 KiB
- `スクリーンショット 2026-12-03 130211.png` — 466.0 KiB
- `スクリーンショット 2026-12-03 130422.png` — 499.7 KiB
- `スクリーンショット 2026-12-03 130444.png` — 465.3 KiB
- `スクリーンショット 2026-12-03 152924.png` — 516.4 KiB
