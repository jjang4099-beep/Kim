#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SJ Knowledge Archive v2.1 Automated Validator & Notebook SVG Linter
===================================================================
- Enforces schema_version == "2.1" and required pipeline meta fields
  (batch_date, schema_version, series_id, status, field_id, group_id, id_prefix, target_db_file)
- Verifies series_id registration against public/data/course_db/catalog.json
- Auto-loads all production DB IDs to detect broken prereq_ids / related_ids
- Enforces Notebook & Highlighter SVG linter rules:
    * Bans gradients (<linearGradient, <radialGradient), <feDropShadow, filter=
    * Bans fixed opaque light background <rect> (breaks dark mode)
    * Enforces minimum font-size >= 11px
    * Enforces max 6 <text> labels
    * Bans internal title banners (centered text near top y <= 24)
    * Bans emojis and requires currentColor
- Enforces Lv.3 War Room rule: visual_aid MUST be null/omitted
"""
import argparse
import glob
import json
import re
import sys
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Set, Tuple

REQUIRED_META = [
    "batch_date",
    "schema_version",
    "series_id",
    "status",
    "field_id",
    "group_id",
    "id_prefix",
    "target_db_file",
]
VALID_STATUSES = {"draft", "reviewed", "approved", "merged"}

LV2_TECH_PREFIXES = ("LV2_ENG", "LV2_TRN", "LV2_MAT", "LV2_BRN", "LV2_MED", "LV2_INF", "LV2_WTH")


def route_lv2_lv3_series(lesson: dict) -> str:
    """Mixed Lv.2/Lv.3 router batch lesson -> canonical catalog series_id."""
    lid = str(lesson.get("id", ""))
    lvl = lesson.get("level")
    if lvl == "Lv.3" or lid.startswith("LV3_"):
        return "deep_lv3_dilemma"
    if any(lid.startswith(p) for p in LV2_TECH_PREFIXES):
        return "deep_lv2_tech"
    return "deep_lv2_society"


def collect_prod_ids(prod_data_dir: Path) -> Set[str]:
    """Collect all existing knowledge/course/work/deep_layers IDs from production data."""
    ids: Set[str] = set()
    if not prod_data_dir.exists():
        return ids

    for sub in ("course_db", "knowledge_db", "work_db", "deep_layers"):
        folder = prod_data_dir / sub
        if not folder.exists():
            continue
        for p in sorted(folder.glob("*.json")):
            try:
                data = json.loads(p.read_text(encoding="utf-8"))
            except Exception:
                continue
            if not isinstance(data, dict):
                continue
            for key in (
                "lessons",
                "history_facts",
                "classic_quotes",
                "idiom_cards",
                "daily_insights",
                "english_expressions",
                "chinese_expressions",
                "english_theme_packs",
            ):
                arr = data.get(key)
                if isinstance(arr, list):
                    for item in arr:
                        if isinstance(item, dict) and item.get("id"):
                            ids.add(str(item["id"]))
            deep = data.get("deep")
            if isinstance(deep, dict):
                for k in deep.keys():
                    ids.add(str(k))
            series = data.get("series")
            if isinstance(series, list):
                for s in series:
                    if isinstance(s, dict):
                        for item_id in s.get("items", []):
                            ids.add(str(item_id))
    return ids


def load_catalog_series_ids(
    catalog_path: Optional[Path],
    catalog_patch_path: Optional[Path] = None,
) -> Optional[Set[str]]:
    """Load registered series_id set from catalog.json (plus optional pending patch)."""
    if not catalog_path or not catalog_path.exists():
        return None
    cat = json.loads(catalog_path.read_text(encoding="utf-8"))
    registered: Set[str] = set()
    for f in cat.get("fields", []):
        for g in f.get("groups", []):
            for cid in g.get("courses", []):
                registered.add(str(cid))
    courses_map = cat.get("courses", {})
    if isinstance(courses_map, dict):
        registered &= set(courses_map.keys())

    if catalog_patch_path and catalog_patch_path.exists():
        patch = json.loads(catalog_patch_path.read_text(encoding="utf-8"))
        cu = patch.get("catalog_updates", {})
        for cid in cu.get("art_west_add_courses", []):
            registered.add(str(cid))
        ng = cu.get("art_new_group")
        if isinstance(ng, dict):
            for cid in ng.get("courses", []):
                registered.add(str(cid))
        up = cu.get("courses_upsert", {})
        if isinstance(up, dict):
            registered |= set(up.keys())
    return registered


def lint_notebook_svg(lid: str, svg: str, body_text: str = "") -> List[str]:
    errs: List[str] = []
    s = svg.strip()
    if not (s.startswith("<svg") and s.endswith("</svg>")):
        errs.append(f"{lid}: SVG root tags malformed")
        return errs

    # 1. Ban AI-SaaS gradients, shadows, filters
    for forbidden in ("<linearGradient", "<radialGradient", "<feDropShadow", "filter=", "drop-shadow"):
        if forbidden in s:
            errs.append(f"{lid}: SVG forbidden SaaS effect '{forbidden}'")

    # 2. Ban fixed opaque light background rect (breaks dark mode)
    for rect_m in re.finditer(r"<rect\b[^>]*>", s, flags=re.IGNORECASE):
        tag = rect_m.group(0)
        fill_m = re.search(r'fill\s*=\s*"([^"]+)"', tag, flags=re.IGNORECASE)
        if not fill_m:
            continue
        fill_val = fill_m.group(1).strip().lower()
        is_light_fill = bool(
            re.match(r"^#(?:fff|ffffff|f[0-9a-f]{5}|e[89a-f][0-9a-f]{4})$", fill_val)
            or fill_val in {"white", "ivory", "snow", "linen", "beige"}
            or fill_val.startswith("url(#bg")
            or re.match(r"^rgb\(\s*2[345]\d", fill_val)
        )
        if not is_light_fill:
            continue
        op_m = re.search(r'(?:fill-)?opacity\s*=\s*"([0-9.]+)"', tag, flags=re.IGNORECASE)
        op_val = float(op_m.group(1)) if op_m else 1.0
        w_m = re.search(r'width\s*=\s*"([0-9.]+%?)"', tag, flags=re.IGNORECASE)
        is_bg_size = False
        if w_m:
            wv = w_m.group(1)
            is_bg_size = wv.endswith("%") or float(wv) >= 200
        if op_val >= 0.5 and is_bg_size:
            errs.append(f"{lid}: SVG has opaque light background rect (breaks dark mode)")
            break

    # 3. Minimum font-size >= 11px (attribute and inline style)
    fsizes = [float(x) for x in re.findall(r'font-size\s*=\s*"([0-9.]+)(?:px)?"', s, flags=re.IGNORECASE)]
    fsizes += [float(x) for x in re.findall(r'font-size\s*:\s*([0-9.]+)\s*px', s, flags=re.IGNORECASE)]
    if fsizes and min(fsizes) < 11.0:
        errs.append(f"{lid}: SVG font-size {min(fsizes)}px < 11px minimum")

    # 4. Max 6 text labels
    texts = re.findall(r"<text\b[^>]*>(.*?)</text>", s, flags=re.DOTALL | re.IGNORECASE)
    if len(texts) > 6:
        errs.append(f"{lid}: SVG has {len(texts)} text labels (max 6)")

    # 5. Ban internal title banner (centered text near top y <= 24)
    if re.search(r'<text\b[^>]*\by="(?:[0-9]|1\d|2[0-4])(?:\.\d+)?"[^>]*text-anchor="middle"', s) or re.search(
        r'<text\b[^>]*text-anchor="middle"[^>]*\by="(?:[0-9]|1\d|2[0-4])(?:\.\d+)?"', s
    ):
        errs.append(f"{lid}: SVG has internal title header (remove; UI renders title)")

    # 6. Ban emojis in SVG
    if re.search(r"[\U0001F300-\U0001FAFF\u26A1\u2728]", s):
        errs.append(f"{lid}: SVG contains emoji")

    # 7. Must use currentColor for Light/Dark adaptability
    if "currentColor" not in s:
        errs.append(f"{lid}: SVG missing currentColor for Light/Dark mode compatibility")

    # 8. Fact/terminology guard
    svg_joined = " ".join(texts)
    if "포물선" in svg_joined and "포물선" not in body_text:
        errs.append(f"{lid}: SVG uses '포물선' not present in body")

    return errs


def validate_files(
    file_paths: Iterable[str],
    external_valid_ids: Optional[Set[str]] = None,
    registered_series_ids: Optional[Set[str]] = None,
) -> Tuple[List[str], List[str]]:
    all_local_ids: Set[str] = set()
    parsed = []
    structural_errors: List[str] = []
    svg_errors: List[str] = []

    for path in sorted(file_paths):
        with open(path, "r", encoding="utf-8") as fp:
            data = json.load(fp)
        parsed.append((path, data))
        for l in data.get("lessons", []):
            lid = l["id"]
            if lid in all_local_ids:
                structural_errors.append(f"{lid}: duplicate ID in batch ({path})")
            all_local_ids.add(lid)

    valid_ids = set(all_local_ids)
    if external_valid_ids:
        valid_ids |= set(external_valid_ids)

    for path, data in parsed:
        meta = data.get("meta", {})
        for k in REQUIRED_META:
            if not meta.get(k):
                structural_errors.append(f"{path}: missing meta.{k}")
        if str(meta.get("schema_version", "")) != "2.1":
            structural_errors.append(f"{path}: meta.schema_version must be '2.1' (got {meta.get('schema_version')!r})")
        if meta.get("status") not in VALID_STATUSES:
            structural_errors.append(f"{path}: invalid meta.status={meta.get('status')}")

        # catalog.json series_id registration check
        if registered_series_ids is not None:
            m_sid = meta.get("series_id")
            is_router = meta.get("target_db_file") == "deep_lv2_lv3_router" and m_sid == "lv2_lv3_advanced"
            if not is_router:
                if m_sid and m_sid not in registered_series_ids:
                    structural_errors.append(f"{path}: unregistered meta.series_id '{m_sid}' (not in catalog.json)")

        for l in data.get("lessons", []):
            lid = l["id"]
            lvl = l.get("level")

            if registered_series_ids is not None:
                is_router = meta.get("target_db_file") == "deep_lv2_lv3_router"
                if is_router:
                    routed = route_lv2_lv3_series(l)
                    if routed not in registered_series_ids:
                        structural_errors.append(f"{lid}: routed series_id '{routed}' not registered in catalog.json")
                elif l.get("series_id") and l["series_id"] not in registered_series_ids:
                    structural_errors.append(f"{lid}: unregistered lesson.series_id '{l['series_id']}' (not in catalog.json)")

            # Spatial-temporal meta
            for k in ("era", "period", "region"):
                if not l.get(k):
                    structural_errors.append(f"{lid}: missing {k}")

            # Summary rhythm
            summary = l.get("summary", "")
            paras = [p.strip() for p in summary.split("\n\n") if p.strip()]
            sents: List[str] = []
            for p in paras:
                sents.extend([s.strip() for s in re.split(r"(?<=[.!?])\s+", p) if s.strip()])
            for idx, s in enumerate(sents, 1):
                if idx % 2 == 1 and s.endswith("때문이다."):
                    structural_errors.append(f"{lid}: odd sentence #{idx} ends with '때문이다.'")
            if len(l.get("feed_short_title", "")) > 45:
                structural_errors.append(f"{lid}: feed_short_title > 45 chars")

            chars = len(summary.replace("\n", ""))
            if lvl == "Lv.1" and (len(paras) != 3 or len(sents) != 6):
                structural_errors.append(f"{lid}: Lv.1 must be 3 paras / 6 sents (got {len(paras)}/{len(sents)})")
            elif lvl == "Lv.2":
                if not (700 <= chars <= 900):
                    structural_errors.append(f"{lid}: Lv.2 chars={chars} outside 700..900")
                if "comparison_matrix" not in l or "quiz" not in l:
                    structural_errors.append(f"{lid}: Lv.2 missing comparison_matrix or quiz")
            elif lvl == "Lv.3":
                if len(paras) != 5 or len(sents) != 10:
                    structural_errors.append(f"{lid}: Lv.3 must be 5 paras / 10 sents (got {len(paras)}/{len(sents)})")
                if l.get("visual_aid") is not None:
                    structural_errors.append(f"{lid}: Lv.3 War Room must have visual_aid=null")

            # Terms & Fact check
            terms = l.get("terms", [])
            if len(terms) != 3:
                structural_errors.append(f"{lid}: terms count != 3")
            for t in terms:
                if not isinstance(t, dict) or "term" not in t or "easy" not in t:
                    structural_errors.append(f"{lid}: term must use v2.1 {{term, easy}} format")
            if len(l.get("fact_check", [])) < 2:
                structural_errors.append(f"{lid}: fact_check < 2")

            # Reference check
            if external_valid_ids is not None:
                for rk in ("prereq_ids", "related_ids"):
                    for ref in l.get(rk, []):
                        if ref not in valid_ids:
                            structural_errors.append(f"{lid}: broken {rk} -> {ref}")

            # SVG Linter
            va = l.get("visual_aid")
            if isinstance(va, dict) and va.get("svg_code"):
                body_all = summary + " " + l.get("background", "") + " " + l.get("behind_story", "")
                svg_errors.extend(lint_notebook_svg(lid, va["svg_code"], body_all))

    return structural_errors, svg_errors


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    default_data = repo_root / "public" / "data"
    default_catalog = default_data / "course_db" / "catalog.json"

    parser = argparse.ArgumentParser(description="SJ Archive v2.1 Draft Validator & Notebook SVG Linter")
    parser.add_argument("files", nargs="*", help="JSON draft files or glob patterns to validate")
    parser.add_argument("--prod-data-dir", default=str(default_data), help="Production public/data directory")
    parser.add_argument("--catalog", default=str(default_catalog), help="Path to catalog.json")
    parser.add_argument("--catalog-patch", default="", help="Optional catalog_patch_v21.json for pre-merge checks")
    parser.add_argument("--skip-catalog-check", action="store_true", help="Skip catalog.json series_id registration check")
    args = parser.parse_args()

    resolved_paths: List[str] = []
    raw_inputs = args.files or ["*.json"]
    for pattern in raw_inputs:
        matches = sorted(glob.glob(pattern))
        if matches:
            resolved_paths.extend(matches)
        elif Path(pattern).is_file():
            resolved_paths.append(pattern)

    if not resolved_paths:
        print("No input JSON files matched.", file=sys.stderr)
        return 2

    prod_ids = collect_prod_ids(Path(args.prod_data_dir))
    reg_series = None
    if not args.skip_catalog_check:
        patch_p = Path(args.catalog_patch) if args.catalog_patch else None
        reg_series = load_catalog_series_ids(Path(args.catalog), patch_p)

    s_err, v_err = validate_files(
        resolved_paths,
        external_valid_ids=prod_ids,
        registered_series_ids=reg_series,
    )
    print(f"Validated files: {len(resolved_paths)} | Prod DB IDs loaded: {len(prod_ids)} | Catalog series: {len(reg_series) if reg_series is not None else 'skipped'}")
    print(f"Structural/Content Errors: {len(s_err)}")
    for e in s_err[:30]:
        print("  [ERR]", e)
    print(f"SVG Notebook Linter Issues: {len(v_err)}")
    for e in v_err[:30]:
        print("  [SVG]", e)

    return 1 if (s_err or v_err) else 0


if __name__ == "__main__":
    sys.exit(main())
