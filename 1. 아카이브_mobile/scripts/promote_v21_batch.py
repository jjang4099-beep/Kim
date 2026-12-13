#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SJ Knowledge Archive v2.1 Lossless Promotion & Merge Pipeline
=============================================================
1. Runs sj_v21_validator.py (hard 0-errors gate).
2. Applies catalog_patch_v21.json cleanly to public/data/course_db/catalog.json.
3. Promotes/merges approved v2.1 draft JSONs into target_db_file under public/data/course_db/
   AND synchronized deep_layers JSONs WITHOUT losing any v2.1 rich fields:
     - visual_aid (including svg_code, public_domain_image metadata, or explicit null)
     - fact_check, quick_choice, comparison_matrix, quiz
     - dilemma_brief, tradeoff_options, vote_prompt
     - terms (canonical v2.1 {term, easy} + legacy {t, d} compatibility)
4. Synchronizes catalog.json course descriptions (episode counts) cleanly.
5. Optionally archives merged drafts (sets meta.status="merged", meta.merged_version) and
   moves superseded waiting-room drafts into 99_merged_archive/.
"""
import argparse
import glob
import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
import sj_v21_validator as validator  # noqa: E402


FIELD_KO_MAP = {
    "history": "역사",
    "economy": "경제",
    "science": "과학",
    "mech": "기계공학",
    "elec": "전기공학",
    "art": "미술",
}

LANE_KO_MAP = {
    "weather_climate_science": "과학",
    "historical_figures_choices": "세계",
    "mental_models_tools": "경제",
    "masterpieces_hidden_codes": "미술",
    "space_design_secrets": "미술",
    "deep_lv2_society": "경제",
    "deep_lv2_tech": "기계",
    "deep_lv3_dilemma": "세계",
}

DEEP_LAYER_FILE_MAP = {
    "weather_climate_science": "53_weather_climate.json",
    "historical_figures_choices": "54_historical_figures.json",
    "mental_models_tools": "55_mental_models.json",
    "masterpieces_hidden_codes": "56_masterpieces.json",
    "space_design_secrets": "57_space_design.json",
}

SERIES_TITLE_MAP = {
    "weather_climate_science": "하늘을 읽는 기상·기후의 비밀",
    "historical_figures_choices": "역사 속 인물, 선택의 기술",
    "mental_models_tools": "흔들리지 않는 사고의 도구들",
    "masterpieces_hidden_codes": "명화와 건축에 숨은 시대의 암호",
    "space_design_secrets": "공간과 디자인의 비밀",
}


def normalize_terms_lossless(terms: list) -> list:
    out = []
    for x in terms or []:
        if not isinstance(x, dict):
            continue
        term = str(x.get("term") or x.get("t") or "").strip()
        easy = str(x.get("easy") or x.get("d") or "").strip()
        if term or easy:
            out.append({"term": term, "easy": easy, "t": term, "d": easy})
    return out


def headword_of(title: str) -> str:
    return str(title or "").split(" — ")[0].strip()


def apply_catalog_patch(catalog_path: Path, patch_path: Path) -> dict:
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    patch = json.loads(patch_path.read_text(encoding="utf-8"))
    cu = patch.get("catalog_updates", {})

    art_field = next((f for f in catalog.get("fields", []) if f["id"] == "art"), None)
    if art_field is not None:
        # 1. art_west add courses
        art_west = next((g for g in art_field.get("groups", []) if g["id"] == "art_west"), None)
        if art_west is not None:
            for cid in cu.get("art_west_add_courses", []):
                if cid not in art_west["courses"]:
                    art_west["courses"].append(cid)
        # 2. art_new_group (art_design)
        ng = cu.get("art_new_group")
        if isinstance(ng, dict) and ng.get("id"):
            existing = next((g for g in art_field.get("groups", []) if g["id"] == ng["id"]), None)
            if existing is None:
                art_field["groups"].append(ng)
            else:
                existing["label"] = ng.get("label", existing.get("label"))
                existing["lane"] = ng.get("lane", existing.get("lane"))
                for cid in ng.get("courses", []):
                    if cid not in existing["courses"]:
                        existing["courses"].append(cid)

    # 3. courses_upsert
    for cid, meta in (cu.get("courses_upsert") or {}).items():
        catalog.setdefault("courses", {})[cid] = meta

    catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return catalog


def build_course_lesson_record(lesson: dict, field_ko: str) -> dict:
    """Build course_db lesson object preserving every v2.1 rich field."""
    rec = {
        "id": lesson["id"],
        "field": field_ko,
        "level": lesson.get("level", "Lv.1"),
        "title": lesson["title"],
        "feed_short_title": lesson.get("feed_short_title", ""),
        "summary": lesson["summary"],
        "behind_story": lesson.get("behind_story", ""),
        "concept": headword_of(lesson["title"]),
        "era": lesson.get("era", ""),
        "period": lesson.get("period", ""),
        "region": lesson.get("region", ""),
    }
    if lesson.get("reading_time_min") is not None:
        rec["reading_time_min"] = lesson["reading_time_min"]
    if lesson.get("order") is not None:
        rec["order"] = lesson["order"]
    if "prereq_ids" in lesson:
        rec["prereq_ids"] = lesson["prereq_ids"]
    if "related_ids" in lesson:
        rec["related_ids"] = lesson["related_ids"]
    if "terms" in lesson:
        rec["terms"] = normalize_terms_lossless(lesson["terms"])

    # Lossless preservation of all v2.1 rich fields
    for k in (
        "visual_aid",
        "fact_check",
        "quick_choice",
        "comparison_matrix",
        "quiz",
        "dilemma_brief",
        "tradeoff_options",
        "vote_prompt",
    ):
        if k in lesson:
            rec[k] = None if (k == "visual_aid" and lesson.get("level") == "Lv.3") else lesson[k]
    if lesson.get("level") == "Lv.3":
        rec["visual_aid"] = None
    return rec


def build_deep_entry(lesson: dict) -> dict:
    """Build deep_layers.deep[id] entry preserving every v2.1 rich field without loss."""
    entry = {
        "lesson": lesson.get("feed_short_title") or lesson.get("title", ""),
        "background": lesson.get("background", ""),
        "terms": normalize_terms_lossless(lesson.get("terms", [])),
        "talk": lesson.get("talk", ""),
        "level": lesson.get("level", "Lv.1"),
        "feed_short_title": lesson.get("feed_short_title", ""),
        "era": lesson.get("era", ""),
        "period": lesson.get("period", ""),
        "region": lesson.get("region", ""),
        "prereq_ids": lesson.get("prereq_ids", []),
        "related_ids": lesson.get("related_ids", []),
    }
    if lesson.get("after"):
        entry["after"] = lesson["after"]
    if lesson.get("reading_time_min") is not None:
        entry["reading_time_min"] = lesson["reading_time_min"]

    # Lossless preservation of all v2.1 rich fields (including explicit visual_aid: null!)
    for k in (
        "visual_aid",
        "fact_check",
        "quick_choice",
        "comparison_matrix",
        "quiz",
        "dilemma_brief",
        "tradeoff_options",
        "vote_prompt",
    ):
        if k in lesson:
            entry[k] = None if (k == "visual_aid" and lesson.get("level") == "Lv.3") else lesson[k]
    if lesson.get("level") == "Lv.3":
        entry["visual_aid"] = None
    return entry


def upsert_by_id(lessons: List[dict], new_rec: dict) -> None:
    for i, existing in enumerate(lessons):
        if existing.get("id") == new_rec["id"]:
            lessons[i] = new_rec
            return
    lessons.append(new_rec)


def sync_catalog_counts(catalog_path: Path, deep_50_path: Path, deep_55_path: Path) -> None:
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    d50 = json.loads(deep_50_path.read_text(encoding="utf-8"))
    d55 = json.loads(deep_55_path.read_text(encoding="utf-8"))

    counts = {}
    for s in d50.get("series", []) + d55.get("series", []):
        counts[s["id"]] = len(s.get("items", []))

    for sid, n in counts.items():
        if sid in catalog.get("courses", {}) and catalog["courses"][sid].get("desc"):
            catalog["courses"][sid]["desc"] = re.sub(
                r"\d+편$",
                f"{n}편",
                catalog["courses"][sid]["desc"],
            )
    catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def promote_package(
    repo_root: Path,
    draft_paths: List[Path],
    catalog_patch_path: Path = None,
    archive_waiting_room: Path = None,
    merged_version: str = "v2.1_2026-12-13",
) -> dict:
    data_dir = repo_root / "public" / "data"
    course_dir = data_dir / "course_db"
    deep_dir = data_dir / "deep_layers"
    catalog_path = course_dir / "catalog.json"

    # 1. Hard validation gate (0 errors required)
    prod_ids = validator.collect_prod_ids(data_dir)
    reg_series = validator.load_catalog_series_ids(catalog_path, catalog_patch_path)
    s_err, v_err = validator.validate_files(
        [str(p) for p in draft_paths],
        external_valid_ids=prod_ids,
        registered_series_ids=reg_series,
    )
    if s_err or v_err:
        raise RuntimeError(f"Validation failed: {len(s_err)} structural, {len(v_err)} SVG errors")

    # 2. Apply catalog patch if provided
    if catalog_patch_path and catalog_patch_path.exists():
        apply_catalog_patch(catalog_path, catalog_patch_path)

    # 3. Group incoming lessons by target_db_file
    today = datetime.now().strftime("%Y-%m-%d")
    lv1_groups: Dict[Tuple[str, str, str], List[dict]] = {}
    router_lessons: List[dict] = []

    for p in sorted(draft_paths):
        doc = json.loads(p.read_text(encoding="utf-8"))
        meta = doc["meta"]
        target = meta["target_db_file"]
        if target == "deep_lv2_lv3_router":
            router_lessons.extend(doc.get("lessons", []))
        else:
            key = (target, meta["series_id"], meta["field_id"])
            lv1_groups.setdefault(key, []).extend(doc.get("lessons", []))

    promoted_count = 0
    touched_files = []

    # 4A. Promote Lv.1 series into target course_db/*.json + deep_layers/*.json
    for (target_file, series_id, field_id), lessons in sorted(lv1_groups.items()):
        lessons_sorted = sorted(lessons, key=lambda x: (x.get("order", 999), x["id"]))
        field_ko = FIELD_KO_MAP.get(field_id, "과학")
        lane_ko = LANE_KO_MAP.get(series_id, field_ko)
        series_title = SERIES_TITLE_MAP.get(series_id) or lessons_sorted[0].get("series_title") or series_id

        # Course DB file
        cdb_path = course_dir / target_file
        if cdb_path.exists():
            cdb = json.loads(cdb_path.read_text(encoding="utf-8"))
        else:
            cdb = {"_comment": f"{series_title} ({series_id}) — v2.1 승격 ({today})", "lessons": []}

        for l in lessons_sorted:
            upsert_by_id(cdb["lessons"], build_course_lesson_record(l, field_ko))
            promoted_count += 1
        cdb["lessons"].sort(key=lambda x: (x.get("order", 999), x["id"]))
        cdb_path.write_text(json.dumps(cdb, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        touched_files.append(str(cdb_path.relative_to(repo_root)))

        # Deep layers file
        dl_name = DEEP_LAYER_FILE_MAP.get(series_id)
        if not dl_name:
            raise RuntimeError(f"No deep_layers mapping for series_id={series_id}")
        dl_path = deep_dir / dl_name
        if dl_path.exists():
            dl = json.loads(dl_path.read_text(encoding="utf-8"))
        else:
            dl = {
                "meta": {"label": f"깊이 읽기 + 연재 — {field_ko} · {series_title}({len(lessons_sorted)}편)", "updated": today},
                "series": [{"id": series_id, "lane": lane_ko, "title": series_title, "items": []}],
                "deep": {},
            }
        dl["meta"]["updated"] = today
        dl["meta"]["label"] = f"깊이 읽기 + 연재 — {field_ko} · {series_title}({len(lessons_sorted)}편)"
        series_obj = next((s for s in dl.get("series", []) if s["id"] == series_id), None)
        if series_obj is None:
            series_obj = {"id": series_id, "lane": lane_ko, "title": series_title, "items": []}
            dl.setdefault("series", []).append(series_obj)
        ordered_ids = [l["id"] for l in lessons_sorted]
        # Keep any extra existing IDs if present, placing ordered_ids cleanly in order
        for old_id in series_obj.get("items", []):
            if old_id not in ordered_ids:
                ordered_ids.append(old_id)
        series_obj["items"] = ordered_ids

        for l in lessons_sorted:
            dl.setdefault("deep", {})[l["id"]] = build_deep_entry(l)

        dl_path.write_text(json.dumps(dl, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        touched_files.append(str(dl_path.relative_to(repo_root)))

    # 4B. Promote Lv.2 / Lv.3 router lessons into deep_01_lv2_lv3.json + 50_deep_lv2_lv3.json
    if router_lessons:
        cdb_path = course_dir / "deep_01_lv2_lv3.json"
        dl_path = deep_dir / "50_deep_lv2_lv3.json"
        cdb = json.loads(cdb_path.read_text(encoding="utf-8"))
        dl = json.loads(dl_path.read_text(encoding="utf-8"))

        for l in sorted(router_lessons, key=lambda x: (x.get("level", ""), x.get("order", 999), x["id"])):
            routed_sid = validator.route_lv2_lv3_series(l)
            field_ko = "기계공학" if routed_sid == "deep_lv2_tech" else ("역사" if routed_sid == "deep_lv3_dilemma" else "경제")
            upsert_by_id(cdb["lessons"], build_course_lesson_record(l, field_ko))
            dl.setdefault("deep", {})[l["id"]] = build_deep_entry(l)
            s_obj = next((s for s in dl.get("series", []) if s["id"] == routed_sid), None)
            if s_obj is not None and l["id"] not in s_obj["items"]:
                s_obj["items"].append(l["id"])
            promoted_count += 1

        total_deep_n = sum(len(s.get("items", [])) for s in dl.get("series", []))
        dl["meta"]["updated"] = today
        dl["meta"]["label"] = f"깊이 읽기 + 연재 — 중급(Lv.2)·고급(Lv.3) 심화 과정({total_deep_n}편)"
        cdb["_comment"] = f"중급(Lv.2) 원리 비교 + 고급(Lv.3) 시대의 딜레마 ({total_deep_n}편) — {today} v2.1 승격"

        cdb_path.write_text(json.dumps(cdb, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        dl_path.write_text(json.dumps(dl, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        touched_files.extend([str(cdb_path.relative_to(repo_root)), str(dl_path.relative_to(repo_root))])

    # 5. Sync catalog.json episode counts
    sync_catalog_counts(catalog_path, deep_dir / "50_deep_lv2_lv3.json", deep_dir / "55_mental_models.json")

    # 6. Mark merged status & archive superseded waiting-room drafts if requested
    archived_files = []
    if archive_waiting_room and archive_waiting_room.exists():
        archive_dir = archive_waiting_room / "99_merged_archive"
        archive_dir.mkdir(parents=True, exist_ok=True)
        # Update meta.status = "merged" inside the promoted package files
        for p in sorted(draft_paths):
            doc = json.loads(p.read_text(encoding="utf-8"))
            doc["meta"]["status"] = "merged"
            doc["meta"]["merged_version"] = merged_version
            doc["meta"]["merged_at"] = today
            p.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        # Move root-level already-merged JSON drafts in 99_신규_초안_대기실/ into 99_merged_archive/
        post_prod_ids = validator.collect_prod_ids(data_dir)
        for root_json in sorted(archive_waiting_room.glob("2026-*.json")):
            try:
                jd = json.loads(root_json.read_text(encoding="utf-8"))
            except Exception:
                continue
            # Check if every lesson/item ID in this root file is already in prod DB (or superseded patch)
            l_ids = [x.get("id") for x in jd.get("lessons", []) if isinstance(x, dict) and x.get("id")]
            is_merged = bool(l_ids) and all(lid in post_prod_ids for lid in l_ids)
            is_known_applied_patch = any(
                tag in root_json.name
                for tag in ("보정패치", "메타패치", "중급애드온_패치", "미검수_검수패치", "영어_culture_c1", "역사_산업혁명", "역사_비서구제국", "역사리더십", "스페인사", "독일사", "라틴아메리카사", "식탁의세계사", "지정학", "행동경제학", "역사경제학", "우주천문", "일상뇌과학", "소재과학", "자동차과학", "선박과학", "항공과학", "철도과학", "건축_AC", "AI디지털", "의학발견", "도시토목", "기상기후", "역사인물", "심리철학", "명화건축", "공간디자인", "중고급_심화배치", "중급Lv2", "고급Lv3")
            )
            if is_merged or is_known_applied_patch:
                dest = archive_dir / root_json.name
                if dest.exists():
                    dest = archive_dir / f"{root_json.stem}_archived{root_json.suffix}"
                shutil.move(str(root_json), str(dest))
                archived_files.append(root_json.name)

    return {
        "promoted_lessons": promoted_count,
        "touched_files": sorted(set(touched_files)),
        "archived_waiting_room_files": archived_files,
    }


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="SJ Archive v2.1 Lossless Promotion & Merge Pipeline")
    parser.add_argument("files", nargs="+", help="Approved v2.1 JSON files or glob pattern")
    parser.add_argument("--catalog-patch", default="", help="Path to catalog_patch_v21.json")
    parser.add_argument("--archive-waiting-room", default="", help="Path to 99_신규_초안_대기실 to archive merged drafts")
    parser.add_argument("--merged-version", default="v2.1_2026-12-13", help="Version tag recorded in meta.merged_version")
    args = parser.parse_args()

    paths: List[Path] = []
    for pat in args.files:
        ms = sorted(glob.glob(pat))
        if ms:
            paths.extend(Path(m) for m in ms)
        elif Path(pat).is_file():
            paths.append(Path(pat))

    if not paths:
        print("No JSON files matched.", file=sys.stderr)
        return 2

    res = promote_package(
        repo_root=repo_root,
        draft_paths=paths,
        catalog_patch_path=Path(args.catalog_patch) if args.catalog_patch else None,
        archive_waiting_room=Path(args.archive_waiting_room) if args.archive_waiting_room else None,
        merged_version=args.merged_version,
    )
    print(f"[OK] 승격 병합 완료: {res['promoted_lessons']}편")
    print("  갱신 DB 파일:", ", ".join(res["touched_files"]))
    print(f"  대기실 아카이브 이동: {len(res['archived_waiting_room_files'])}개 파일")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
