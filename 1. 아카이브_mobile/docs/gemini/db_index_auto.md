# SJ 지식 아카이브 운영 DB 자동 인덱스 (자동 생성)

- **생성 시각:** 2026-12-13 20:48:55
- **등록 과정 수:** 59개 · **과정 총 편수:** 578편 · **전체 고유 ID:** 1877개
- **시각 자료 분포:** `none` 399편, `public_domain_image` 10편, `public_domain_image_legacy` 31편, `svg_diagram` 27편, `svg_diagram_legacy` 111편

> 이 문서는 `python scripts/generate_db_index.py`가 운영 JSON 전체를 스캔해 자동 생성합니다. 수동 편집하지 마세요.

## 1. 과정(Series)별 자동 색인

| series_id | 분야/갈래 | id_prefix | 편수 | next_available_id | visual_type 통계 | used_ids (범위) |
|---|---|---|---:|---|---|---|
| `greece` | history/west | `HI` | 10 | `HI_546` | none:10 | HI_424 ~ HI_194 |
| `rome` | history/west | `HI` | 14 | `HI_546` | none:14 | HI_425 ~ HI_364 |
| `goryeo` | history/korea | `HI` | 10 | `HI_546` | none:10 | HI_242 ~ HI_155 |
| `sengoku` | history/japan | `HI` | 12 | `HI_546` | none:12 | HI_381 ~ HI_203 |
| `chunqiu` | history/china | `HI` | 10 | `HI_546` | none:10 | HI_411 ~ HI_198 |
| `qinhan` | history/china | `HI` | 7 | `HI_546` | none:7 | HI_303 ~ HI_417 |
| `joseon_early` | history/korea | `HI` | 13 | `HI_546` | none:13 | HI_245 ~ HI_391 |
| `tudor` | history/west | `HI` | 5 | `HI_546` | none:5 | HI_178 ~ HI_181 |
| `samguk` | history/korea | `HI` | 12 | `HI_546` | none:12 | HI_396 ~ HI_333 |
| `voyage` | history/west | `HI` | 7 | `HI_546` | none:7 | HI_201 ~ HI_204 |
| `modern_korea` | history/korea | `HI` | 12 | `HI_546` | none:12 | HI_394 ~ HI_170 |
| `usa` | history/west | `HI` | 9 | `HI_546` | none:9 | HI_323 ~ HI_299 |
| `science` | science/science_people | `HI` | 10 | `HI_546` | none:10 | HI_291 ~ HI_327 |
| `econ_money` | economy/economy_basic | `EC` | 10 | `EC_021` | none:6, public_domain_image_legacy:1, svg_diagram_legacy:3 | EC_001 ~ EC_010 |
| `marie_antoinette` | history/west | `HI` | 9 | `HI_546` | none:9 | HI_458 ~ HI_466 |
| `france` | history/west | `HI` | 12 | `HI_546` | none:12 | HI_467 ~ HI_478 |
| `yisunsin` | history/korea | `HI` | 10 | `HI_546` | none:10 | HI_479 ~ HI_488 |
| `sejong` | history/korea | `HI` | 10 | `HI_546` | none:10 | HI_489 ~ HI_498 |
| `econ_crisis` | economy/economy_basic | `EC` | 10 | `EC_021` | none:7, svg_diagram_legacy:3 | EC_011 ~ EC_020 |
| `mech_machines` | mech/mech_basic | `ME` | 10 | `ME_011` | none:5, public_domain_image_legacy:1, svg_diagram_legacy:4 | ME_001 ~ ME_010 |
| `elec_story` | elec/elec_basic | `EL` | 10 | `EL_011` | none:2, public_domain_image_legacy:1, svg_diagram_legacy:7 | EL_001 ~ EL_010 |
| `science_body` | science/science_people | `BI` | 10 | `BI_011` | none:4, public_domain_image_legacy:3, svg_diagram_legacy:3 | BI_001 ~ BI_010 |
| `elec_phone` | elec/elec_daily | `PH` | 10 | `PH_011` | none:3, svg_diagram_legacy:7 | PH_001 ~ PH_010 |
| `bio_daily` | science/science_daily | `BD` | 10 | `BD_011` | none:6, svg_diagram_legacy:4 | BD_001 ~ BD_010 |
| `sci_home` | science/science_daily | `HM` | 10 | `HM_011` | none:3, svg_diagram_legacy:7 | HM_001 ~ HM_010 |
| `mech_commute` | mech/mech_daily | `MC` | 10 | `MC_011` | none:6, svg_diagram_legacy:4 | MC_001 ~ MC_010 |
| `art_paintings` | art/art_west | `AR` | 10 | `AR_011` | public_domain_image_legacy:9, svg_diagram_legacy:1 | AR_001 ~ AR_010 |
| `art_modern` | art/art_west | `AM` | 10 | `AM_011` | none:4, public_domain_image_legacy:4, svg_diagram_legacy:2 | AM_001 ~ AM_010 |
| `econ_news` | economy/economy_q | `EQ` | 10 | `EQ_011` | none:6, svg_diagram_legacy:4 | EQ_001 ~ EQ_010 |
| `econ_wallet` | economy/economy_q | `EW` | 10 | `EW_011` | none:7, svg_diagram_legacy:3 | EW_001 ~ EW_010 |
| `arch_city` | mech/mech_mobility | `AC` | 10 | `AC_011` | svg_diagram_legacy:10 | AC_001 ~ AC_010 |
| `food_history` | history/world | `FD` | 10 | `FD_011` | none:7, public_domain_image_legacy:2, svg_diagram_legacy:1 | FD_001 ~ FD_010 |
| `digital_ai` | elec/elec_daily | `AI` | 10 | `AI_011` | none:4, svg_diagram_legacy:6 | AI_001 ~ AI_010 |
| `geopolitics` | history/world | `GP` | 10 | `GP_011` | none:4, public_domain_image_legacy:3, svg_diagram_legacy:3 | GP_001 ~ GP_010 |
| `space_astronomy` | science/science_frontier | `SPC` | 10 | `SPC_011` | none:5, public_domain_image_legacy:2, svg_diagram_legacy:3 | SPC_001 ~ SPC_010 |
| `brain_daily` | science/science_frontier | `BR` | 10 | `BR_011` | none:7, svg_diagram_legacy:3 | BR_001 ~ BR_010 |
| `material_science` | science/science_frontier | `MAT` | 10 | `MAT_011` | none:8, svg_diagram_legacy:2 | MAT_001 ~ MAT_010 |
| `car_science` | mech/mech_mobility | `CAR` | 10 | `CAR_011` | none:2, svg_diagram_legacy:8 | CAR_001 ~ CAR_010 |
| `ship_science` | mech/mech_mobility | `SHP` | 10 | `SHP_011` | none:5, svg_diagram_legacy:5 | SHP_001 ~ SHP_010 |
| `aviation_science` | mech/mech_mobility | `AVI` | 10 | `AVI_011` | none:4, svg_diagram_legacy:6 | AVI_001 ~ AVI_010 |
| `train_science` | mech/mech_mobility | `TRN` | 10 | `TRN_011` | none:5, public_domain_image_legacy:1, svg_diagram_legacy:4 | TRN_001 ~ TRN_010 |
| `behavioral_econ` | economy/economy_deep | `EB` | 10 | `EB_011` | none:7, svg_diagram_legacy:3 | EB_001 ~ EB_010 |
| `econ_history` | economy/economy_deep | `EH` | 10 | `EH_011` | none:8, svg_diagram_legacy:2 | EH_001 ~ EH_010 |
| `history_leadership` | leadership/leadership_decision | `HI/LD` | 10 | `LD_011` | none:8, public_domain_image_legacy:2 | HI_514 ~ LD_010 |
| `industrial_rev` | history/west | `HI` | 12 | `HI_546` | none:12 | HI_499 ~ HI_510 |
| `world_empires` | history/world | `HI` | 3 | `HI_546` | none:3 | HI_511 ~ HI_513 |
| `spain_history` | history/west | `HI` | 10 | `HI_546` | none:10 | HI_516 ~ HI_525 |
| `germany_history` | history/west | `HI` | 10 | `HI_546` | none:10 | HI_526 ~ HI_535 |
| `latin_america` | history/world | `HI` | 10 | `HI_546` | none:10 | HI_536 ~ HI_545 |
| `deep_lv2_society` | economy/economy_deep | `LV2_ART/LV2_DSN/LV2_ECO/LV2_FIG/LV2_GEO/LV2_HIS/LV2_PSY` | 11 | `LV2_ECO_004` | none:7, svg_diagram:4 | LV2_HIS_001 ~ LV2_DSN_001 |
| `deep_lv2_tech` | mech/mech_mobility | `LV2_BRN/LV2_ENG/LV2_INF/LV2_MAT/LV2_MED/LV2_TRN/LV2_WTH` | 10 | `LV2_ENG_004` | none:9, svg_diagram:1 | LV2_ENG_001 ~ LV2_WTH_001 |
| `deep_lv3_dilemma` | leadership/leadership_dilemma | `LV3_ART/LV3_DSN/LV3_ENG/LV3_FIG/LV3_GEO/LV3_INF/LV3_MED/LV3_PSY/LV3_WAR` | 15 | `LV3_WAR_006` | none:15 | LV3_WAR_001 ~ LV3_DSN_001 |
| `medical_breakthroughs` | science/science_frontier | `MED` | 10 | `MED_011` | none:6, public_domain_image_legacy:2, svg_diagram_legacy:2 | MED_001 ~ MED_010 |
| `urban_infrastructure` | mech/mech_mobility | `INF` | 10 | `INF_011` | none:9, svg_diagram_legacy:1 | INF_001 ~ INF_010 |
| `weather_climate_science` | science/science_frontier | `WTH` | 7 | `WTH_008` | svg_diagram:7 | WTH_001 ~ WTH_007 |
| `historical_figures_choices` | leadership/leadership_decision | `FIG` | 7 | `FIG_008` | public_domain_image:6, svg_diagram:1 | FIG_001 ~ FIG_007 |
| `mental_models_tools` | leadership/leadership_thinking | `PSY` | 7 | `PSY_008` | none:2, svg_diagram:5 | PSY_001 ~ PSY_007 |
| `masterpieces_hidden_codes` | art/art_west | `ART` | 7 | `ART_008` | public_domain_image:4, svg_diagram:3 | ART_001 ~ ART_007 |
| `space_design_secrets` | art/art_design | `DSN` | 7 | `DSN_008` | none:1, svg_diagram:6 | DSN_001 ~ DSN_007 |

## 2. Prefix별 다음 사용 가능 ID 레지스트리

| id_prefix | 사용 개수 | 시작 ID | 마지막 ID | next_available_id |
|---|---:|---|---|---|
| `AC` | 10 | `AC_001` | `AC_010` | `AC_011` |
| `AI` | 10 | `AI_001` | `AI_010` | `AI_011` |
| `AM` | 10 | `AM_001` | `AM_010` | `AM_011` |
| `AR` | 10 | `AR_001` | `AR_010` | `AR_011` |
| `ART` | 7 | `ART_001` | `ART_007` | `ART_008` |
| `AVI` | 10 | `AVI_001` | `AVI_010` | `AVI_011` |
| `BD` | 10 | `BD_001` | `BD_010` | `BD_011` |
| `BI` | 10 | `BI_001` | `BI_010` | `BI_011` |
| `BR` | 10 | `BR_001` | `BR_010` | `BR_011` |
| `CAR` | 10 | `CAR_001` | `CAR_010` | `CAR_011` |
| `CLQ` | 152 | `CLQ_001` | `CLQ_166` | `CLQ_167` |
| `DSN` | 7 | `DSN_001` | `DSN_007` | `DSN_008` |
| `EB` | 10 | `EB_001` | `EB_010` | `EB_011` |
| `EC` | 20 | `EC_001` | `EC_020` | `EC_021` |
| `EH` | 10 | `EH_001` | `EH_010` | `EH_011` |
| `EL` | 10 | `EL_001` | `EL_010` | `EL_011` |
| `EN` | 359 | `EN_001` | `EN_635` | `EN_636` |
| `EQ` | 10 | `EQ_001` | `EQ_010` | `EQ_011` |
| `EW` | 10 | `EW_001` | `EW_010` | `EW_011` |
| `FD` | 10 | `FD_001` | `FD_010` | `FD_011` |
| `FIG` | 7 | `FIG_001` | `FIG_007` | `FIG_008` |
| `GP` | 10 | `GP_001` | `GP_010` | `GP_011` |
| `HI` | 545 | `HI_001` | `HI_545` | `HI_546` |
| `HM` | 10 | `HM_001` | `HM_010` | `HM_011` |
| `IDC` | 122 | `IDC_001` | `IDC_162` | `IDC_163` |
| `INF` | 10 | `INF_001` | `INF_010` | `INF_011` |
| `INS` | 122 | `INS_001` | `INS_124` | `INS_125` |
| `LD` | 9 | `LD_002` | `LD_010` | `LD_011` |
| `LV2_ART` | 1 | `LV2_ART_001` | `LV2_ART_001` | `LV2_ART_002` |
| `LV2_BRN` | 1 | `LV2_BRN_001` | `LV2_BRN_001` | `LV2_BRN_002` |
| `LV2_DSN` | 1 | `LV2_DSN_001` | `LV2_DSN_001` | `LV2_DSN_002` |
| `LV2_ECO` | 3 | `LV2_ECO_001` | `LV2_ECO_003` | `LV2_ECO_004` |
| `LV2_ENG` | 3 | `LV2_ENG_001` | `LV2_ENG_003` | `LV2_ENG_004` |
| `LV2_FIG` | 1 | `LV2_FIG_001` | `LV2_FIG_001` | `LV2_FIG_002` |
| `LV2_GEO` | 2 | `LV2_GEO_001` | `LV2_GEO_002` | `LV2_GEO_003` |
| `LV2_HIS` | 2 | `LV2_HIS_001` | `LV2_HIS_002` | `LV2_HIS_003` |
| `LV2_INF` | 1 | `LV2_INF_001` | `LV2_INF_001` | `LV2_INF_002` |
| `LV2_MAT` | 2 | `LV2_MAT_001` | `LV2_MAT_002` | `LV2_MAT_003` |
| `LV2_MED` | 1 | `LV2_MED_001` | `LV2_MED_001` | `LV2_MED_002` |
| `LV2_PSY` | 1 | `LV2_PSY_001` | `LV2_PSY_001` | `LV2_PSY_002` |
| `LV2_TRN` | 1 | `LV2_TRN_001` | `LV2_TRN_001` | `LV2_TRN_002` |
| `LV2_WTH` | 1 | `LV2_WTH_001` | `LV2_WTH_001` | `LV2_WTH_002` |
| `LV3_ART` | 1 | `LV3_ART_001` | `LV3_ART_001` | `LV3_ART_002` |
| `LV3_DSN` | 1 | `LV3_DSN_001` | `LV3_DSN_001` | `LV3_DSN_002` |
| `LV3_ENG` | 2 | `LV3_ENG_001` | `LV3_ENG_002` | `LV3_ENG_003` |
| `LV3_FIG` | 1 | `LV3_FIG_001` | `LV3_FIG_001` | `LV3_FIG_002` |
| `LV3_GEO` | 1 | `LV3_GEO_001` | `LV3_GEO_001` | `LV3_GEO_002` |
| `LV3_INF` | 2 | `LV3_INF_001` | `LV3_INF_002` | `LV3_INF_003` |
| `LV3_MED` | 1 | `LV3_MED_001` | `LV3_MED_001` | `LV3_MED_002` |
| `LV3_PSY` | 1 | `LV3_PSY_001` | `LV3_PSY_001` | `LV3_PSY_002` |
| `LV3_WAR` | 5 | `LV3_WAR_001` | `LV3_WAR_005` | `LV3_WAR_006` |
| `MAT` | 10 | `MAT_001` | `MAT_010` | `MAT_011` |
| `MC` | 10 | `MC_001` | `MC_010` | `MC_011` |
| `ME` | 10 | `ME_001` | `ME_010` | `ME_011` |
| `MED` | 10 | `MED_001` | `MED_010` | `MED_011` |
| `PH` | 10 | `PH_001` | `PH_010` | `PH_011` |
| `PSY` | 7 | `PSY_001` | `PSY_007` | `PSY_008` |
| `SHP` | 10 | `SHP_001` | `SHP_010` | `SHP_011` |
| `SPC` | 10 | `SPC_001` | `SPC_010` | `SPC_011` |
| `TRN` | 10 | `TRN_001` | `TRN_010` | `TRN_011` |
| `WTH` | 7 | `WTH_001` | `WTH_007` | `WTH_008` |
| `ZH` | 217 | `ZH_001` | `ZH_217` | `ZH_218` |
