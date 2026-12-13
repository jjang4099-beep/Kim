#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SJ Knowledge Archive Automated DB Index Generator (Replaces manual 중복방지표)
=============================================================================
Scans all production JSONs under public/data/ (course_db, deep_layers, knowledge_db, work_db)
and outputs per-series + per-prefix statistics:
  - series_id, series_title, field_id, group_id, id_prefix
  - used_ids, next_available_id, episode_count
  - visual_type counts (svg_diagram, public_domain_image, none, plus legacy diagrams.js coverage)

Outputs:
  - docs/gemini/db_index_auto.json
  - docs/gemini/db_index_auto.md
"""
import argparse
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Set, Tuple


ID_RE = re.compile(r"^([A-Z0-9_]+?)_(\d+)$")


def parse_id(item_id: str) -> Tuple[str, int, int]:
    """Return (prefix, number, zero_pad_width) for IDs like ART_003 or LV2_DSN_001."""
    m = ID_RE.match(str(item_id))
    if not m:
        return ("OTHER", -1, 3)
    return (m.group(1), int(m.group(2)), len(m.group(2)))


def next_id_for_prefix(prefix: str, used_nums: List[int], width: int = 3) -> str:
    if not used_nums:
        return f"{prefix}_{str(1).zfill(width)}"
    nxt = max(used_nums) + 1
    return f"{prefix}_{str(nxt).zfill(max(width, len(str(nxt))))}"


def load_legacy_diagrams(repo_root: Path) -> Tuple[Set[str], Set[str]]:
    """Extract legacy IDs registered in public/js/diagrams.js and public/js/diagrams/*.js."""
    svg_ids: Set[str] = set()
    vis_ids: Set[str] = set()
    js_files = [repo_root / "public" / "js" / "diagrams.js"]
    pack_dir = repo_root / "public" / "js" / "diagrams"
    if pack_dir.exists():
        js_files.extend(sorted(pack_dir.glob("*.js")))
    for p in js_files:
        if not p.exists():
            continue
        text = p.read_text(encoding="utf-8", errors="ignore")
        # Distinguish _DIAGRAMS vs _VISUALS blocks heuristically by img/know vs svg:
        for m in re.finditer(r'["\']?([A-Z]{2,5}(?:_[A-Z0-9]+)?_\d{2,4})["\']?\s*:\s*\{', text):
            cid = m.group(1)
            snippet = text[m.start():m.start() + 500]
            if "img/know/" in snippet:
                vis_ids.add(cid)
            elif '"svg"' in snippet or "svg:" in snippet:
                svg_ids.add(cid)
    return svg_ids, vis_ids


def build_index(repo_root: Path) -> dict:
    data_dir = repo_root / "public" / "data"
    course_dir = data_dir / "course_db"
    deep_dir = data_dir / "deep_layers"
    know_dir = data_dir / "knowledge_db"
    work_dir = data_dir / "work_db"

    catalog = json.loads((course_dir / "catalog.json").read_text(encoding="utf-8"))
    series_meta_map: Dict[str, dict] = {}
    for f in catalog.get("fields", []):
        fid = f["id"]
        flabel = f.get("label", fid)
        for g in f.get("groups", []):
            gid = g["id"]
            glabel = g.get("label", gid)
            for cid in g.get("courses", []):
                series_meta_map[cid] = {
                    "field_id": fid,
                    "field_label": flabel,
                    "group_id": gid,
                    "group_label": glabel,
                }

    # Load all deep_layers series & deep entries
    series_list: List[dict] = []
    deep_map: Dict[str, dict] = {}
    for p in sorted(deep_dir.glob("*.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        for s in d.get("series", []):
            series_list.append({**s, "_source_file": p.name})
        for k, v in (d.get("deep") or {}).items():
            deep_map[k] = v

    # Load all course_db lessons & source files
    lesson_map: Dict[str, dict] = {}
    lesson_file: Dict[str, str] = {}
    for p in sorted(course_dir.glob("*.json")):
        if p.name in {"catalog.json", "english_themes.json", "history_backbone.json", "history_themes.json"}:
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        for l in d.get("lessons", []):
            if isinstance(l, dict) and l.get("id"):
                lesson_map[l["id"]] = l
                lesson_file[l["id"]] = p.name

    # Load knowledge_db + work_db IDs for global prefix registry
    global_prefix_nums: Dict[str, List[int]] = defaultdict(list)
    global_prefix_width: Dict[str, int] = defaultdict(lambda: 3)
    global_ids: Set[str] = set(lesson_map.keys()) | set(deep_map.keys())

    for folder in (know_dir, work_dir):
        if not folder.exists():
            continue
        for p in sorted(folder.glob("*.json")):
            try:
                d = json.loads(p.read_text(encoding="utf-8"))
            except Exception:
                continue
            if not isinstance(d, dict):
                continue
            for key in ("history_facts", "classic_quotes", "idiom_cards", "daily_insights", "english_expressions", "chinese_expressions"):
                arr = d.get(key)
                if isinstance(arr, list):
                    for it in arr:
                        if isinstance(it, dict) and it.get("id"):
                            global_ids.add(str(it["id"]))

    for item_id in sorted(global_ids):
        pref, num, width = parse_id(item_id)
        if num >= 0:
            global_prefix_nums[pref].append(num)
            global_prefix_width[pref] = max(global_prefix_width[pref], width)

    legacy_svg_ids, legacy_vis_ids = load_legacy_diagrams(repo_root)

    # Build per-series index rows
    series_rows: List[dict] = []
    global_visual_counts = Counter()

    for s in series_list:
        sid = s["id"]
        items = list(s.get("items", []))
        cmeta = series_meta_map.get(sid, {"field_id": "unregistered", "field_label": "-", "group_id": "-", "group_label": "-"})

        prefixes = Counter()
        pref_nums: Dict[str, List[int]] = defaultdict(list)
        pref_width: Dict[str, int] = defaultdict(lambda: 3)
        vis_counts = Counter()
        db_files = set()

        for lid in items:
            if lid in lesson_file:
                db_files.add(lesson_file[lid])
            pref, num, width = parse_id(lid)
            if num >= 0:
                prefixes[pref] += 1
                pref_nums[pref].append(num)
                pref_width[pref] = max(pref_width[pref], width)

            dp = deep_map.get(lid) or {}
            ls = lesson_map.get(lid) or {}
            va = dp.get("visual_aid") if "visual_aid" in dp else ls.get("visual_aid")

            if va is not None and isinstance(va, dict):
                vtype = va.get("type") or ("svg_diagram" if va.get("svg_code") else "public_domain_image")
            elif ("visual_aid" in dp and dp["visual_aid"] is None) or dp.get("level") == "Lv.3":
                vtype = "none"
            elif lid in legacy_vis_ids:
                vtype = "public_domain_image_legacy"
            elif lid in legacy_svg_ids:
                vtype = "svg_diagram_legacy"
            else:
                vtype = "none"
            vis_counts[vtype] += 1
            global_visual_counts[vtype] += 1

        primary_prefix = prefixes.most_common(1)[0][0] if prefixes else "MIXED"
        # Use global max for that prefix so next_available_id never collides across series sharing a prefix (e.g., HI)
        next_avail = (
            next_id_for_prefix(primary_prefix, global_prefix_nums[primary_prefix], global_prefix_width[primary_prefix])
            if primary_prefix in global_prefix_nums
            else next_id_for_prefix(primary_prefix, pref_nums[primary_prefix], pref_width[primary_prefix])
        )

        series_rows.append({
            "series_id": sid,
            "series_title": s.get("title", sid),
            "field_id": cmeta["field_id"],
            "group_id": cmeta["group_id"],
            "id_prefix": primary_prefix if len(prefixes) == 1 else "/".join(sorted(prefixes.keys())),
            "episode_count": len(items),
            "used_ids": items,
            "next_available_id": next_avail,
            "target_db_files": sorted(db_files) if db_files else ["knowledge_db/history_facts"],
            "deep_layer_file": s["_source_file"],
            "visual_type": dict(sorted(vis_counts.items())),
        })

    prefix_registry = {}
    for pref in sorted(global_prefix_nums.keys()):
        nums = sorted(set(global_prefix_nums[pref]))
        w = global_prefix_width[pref]
        prefix_registry[pref] = {
            "count": len(nums),
            "min_id": f"{pref}_{str(nums[0]).zfill(w)}",
            "max_id": f"{pref}_{str(nums[-1]).zfill(w)}",
            "next_available_id": next_id_for_prefix(pref, nums, w),
        }

    return {
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "total_series": len(series_rows),
        "total_course_episodes": sum(r["episode_count"] for r in series_rows),
        "total_unique_ids": len(global_ids),
        "visual_type_summary": dict(sorted(global_visual_counts.items())),
        "prefix_registry": prefix_registry,
        "series": series_rows,
    }


def render_markdown(idx: dict) -> str:
    lines = [
        "# SJ 지식 아카이브 운영 DB 자동 인덱스 (자동 생성)",
        "",
        f"- **생성 시각:** {idx['generated_at']}",
        f"- **등록 과정 수:** {idx['total_series']}개 · **과정 총 편수:** {idx['total_course_episodes']}편 · **전체 고유 ID:** {idx['total_unique_ids']}개",
        f"- **시각 자료 분포:** " + ", ".join(f"`{k}` {v}편" for k, v in idx["visual_type_summary"].items()),
        "",
        "> 이 문서는 `python scripts/generate_db_index.py`가 운영 JSON 전체를 스캔해 자동 생성합니다. 수동 편집하지 마세요.",
        "",
        "## 1. 과정(Series)별 자동 색인",
        "",
        "| series_id | 분야/갈래 | id_prefix | 편수 | next_available_id | visual_type 통계 | used_ids (범위) |",
        "|---|---|---|---:|---|---|---|",
    ]
    for r in idx["series"]:
        vtxt = ", ".join(f"{k}:{v}" for k, v in r["visual_type"].items()) or "none"
        uids = r["used_ids"]
        urange = f"{uids[0]} ~ {uids[-1]}" if len(uids) > 1 else (uids[0] if uids else "-")
        lines.append(
            f"| `{r['series_id']}` | {r['field_id']}/{r['group_id']} | `{r['id_prefix']}` | {r['episode_count']} | `{r['next_available_id']}` | {vtxt} | {urange} |"
        )

    lines.extend([
        "",
        "## 2. Prefix별 다음 사용 가능 ID 레지스트리",
        "",
        "| id_prefix | 사용 개수 | 시작 ID | 마지막 ID | next_available_id |",
        "|---|---:|---|---|---|",
    ])
    for pref, info in idx["prefix_registry"].items():
        lines.append(
            f"| `{pref}` | {info['count']} | `{info['min_id']}` | `{info['max_id']}` | `{info['next_available_id']}` |"
        )
    return "\n".join(lines) + "\n"


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="SJ Archive Automated Production DB Index Generator")
    parser.add_argument("--json-out", default=str(repo_root / "docs" / "gemini" / "db_index_auto.json"))
    parser.add_argument("--md-out", default=str(repo_root / "docs" / "gemini" / "db_index_auto.md"))
    args = parser.parse_args()

    idx = build_index(repo_root)
    json_p = Path(args.json_out)
    md_p = Path(args.md_out)
    json_p.parent.mkdir(parents=True, exist_ok=True)
    md_p.parent.mkdir(parents=True, exist_ok=True)

    json_p.write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")
    md_p.write_text(render_markdown(idx), encoding="utf-8")

    print(
        f"[OK] DB 자동 인덱스 생성 완료 — 과정 {idx['total_series']}개 / 편수 {idx['total_course_episodes']}편 / 고유 ID {idx['total_unique_ids']}개"
    )
    print(f"  visual_type 통계: {idx['visual_type_summary']}")
    print(f"  JSON: {json_p}")
    print(f"  MD:   {md_p}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
