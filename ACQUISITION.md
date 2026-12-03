# HOMURA RT-A interior — reference acquisition table

Source priority: Mazda official → 2002 Spirit R catalogue → Type A photos → other FD3S photos. All files are local; the game never loads any external URL.

| Ref | Role | Source URL | HTTP | Result | Files kept | Notes |
|---|---|---|---|---|---|---|
| ref01_dashboard | Dashboard overall | https://goetheweb.jp/uploads/2025/08/06_cartrend-82-1-1200x791.jpg | 200 | success | 1 |  |
| ref02_meter_area | Meter area | https://images.squarespace-cdn.com/content/v1/5f465724d2de75289a81a156/40f69a14-5cfc-4532-98bd-624f11fe2d18/Mazda%2BRX-7%2Bshoot%2B2022-18.jpg | 200 | success | 1 |  |
| ref03_center_console | Centre console | https://toprankglobal.jp/picture/vehicle/99828_10.jpg | 200 | success | 1 |  |
| ref04_door_trim | Door trim | https://jafmate.jp/car/__icsFiles/afieldfile/2025/08/03/1A3A0058.jpg | 200 | success | 1 |  |
| ref05a_spirit_r_catalogue_pdf | 2002 Spirit R catalogue (PDF → pages) | https://images.jdm-catalogues.com/mazda/rx-7/fd/type_6/mazda_rx7_fd_type_6_spirit_r/catalogue.pdf | 200 | success | 12 |  |
| ref05b_mazda_newsroom_2002 | Mazda official newsroom 2002-03-25 (Spirit R spec text) | https://newsroom.mazda.com/ja/publicity/release/2002/200203/0325.html | 200 | success | 1 | Extracted 1 valid images from 1 candidates; text len=4855 |
| ref05c_erix7_fd02 | erix7 FD 2002 model gallery | https://www.erix7.nl/mazda/fd02.html | 200 | success | 8 | Extracted 8 valid images from 20 candidates; text len=775 |
| ref06_pedals_footwell | Pedals / footwell | https://media.gqjapan.jp/photos/69bc27948f993826e701f2bb/master/w_1600%2Cc_limit/mazda-rx-7-16.jpg | 200 | success | 1 |  |
| ref07_rhd_cockpit | RHD cockpit | https://smclassiccars.com/uploads/postfotos/rhd-jdm-mazda-rx-7-fd3s-fd-efini-type-r-federal-legal-13b-rew-9.jpg | 200 | success | 1 |  |
| ref08_rear_cargo_2seater | Rear cargo (2-seater) | https://toprankglobal.jp/picture/vehicle/96734_41.jpg | 200 | success | 1 |  |
| ref09_shift_handbrake | Shifter / handbrake | https://images.squarespace-cdn.com/content/v1/5f465724d2de75289a81a156/dae5b6a7-666c-40ef-b17c-3644bf5aef49/Mazda%2BRX-7%2Bshoot%2B2022-14.jpg | 200 | success | 1 |  |
| ref10_meter_closeup | Meter close-up | https://images.squarespace-cdn.com/content/v1/5f465724d2de75289a81a156/a596eaf2-de08-4680-ad0f-5101d4d76ae8/Mazda%2BRX-7%2Bshoot%2B2022-24.jpg | 200 | success | 1 |  |
| ref11_rhd_door_card | RHD driver door card | https://www.rx7parts.com/products/rhd-right-driver-side-door-card-panel-with-speaker-grill-and-ac-vent-rx7-fd-fd3s-93-02-mazda-s4b0-232 | 200 | success | 8 | Extracted 8 valid images from 33 candidates; text len=25725 |
| ref12_erix7_rx7int | erix7 interior gallery (SA/FC images pruned) | https://www.erix7.nl/mazda/rx7int.html | 200 | success | 8 | Extracted 8 valid images from 81 candidates; text len=8086 |
| ref13_nengun_1991_brochure | Mazda Oct-1991 FD3S brochure (Nengun) | https://www.nengun.com/oem/mazda/rx-7-fd3s/rx-7-october-1991-brochure | 403 | success | 3 | Direct scripted GET returned HTTP 403; page text and 3 brochure images obtained via the standard page fetcher (no access-control bypass). |
| ref14_carphotographers_gallery | Photographer gallery (FD3S interior) | https://www.carphotographers.com.au/gallery/mazda-rx7-fd3s-for-sale | 200 | success | 8 | Extracted 8 valid images from 18 candidates; text len=17890 |

Totals: 14 reference groups / 16 URLs tested / 14 groups succeeded / 81 unique verified images after SHA-256 + perceptual de-duplication (see `reference-summary.json`, `files-verified.json`).

## Visually inspected (opened and viewed as images, not judged by URL)

Catalogue pages 03–09 and 08 (ref05a), ref01–04, ref06–11, erix7 `SpiritRdash` / `SpiritRinstr`, ref14_04–15, the erix7 exterior image. Images in ref12 that turned out to be SA/FC generation were removed; ref14_09–18 were added after viewing.

## Key findings used by the model

- Type A = 2-seater 5MT, RECARO red full-bucket seats with integrated headrest + twin harness holes and dark carbon-kevlar shell (Type B/C = 4-seat red leather → not used).
- Soft-paint (matte) meter panel, centre panel, console and power-window switch panel.
- NARDI-type 3-spoke leather wheel with red stitch; red-stitched leather shift knob + boot and handbrake lever + boot.
- Gunmetal cluster, 5 chrome-ringed white dials, red needles: tach 0–9 (red 8–9) centre, speedo right, boost upper-left, water temp lower-left, fuel far left, green turn arrows above.
- Drilled alloy clutch/brake, ribbed accelerator, dead pedal; perforated aluminium passenger footrest; silver sill plates.
- Driver door: AC vent, two window switches, red lock tab; passenger door: grab handle. Rear: lidded bins, partition, strut-tower speakers.
