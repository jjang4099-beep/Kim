#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SJ 아카이브 (Antigravity) 자동 스프라이트 슬라이싱 & 투명 배경 추출 배치 스크립트
================================================================================
역할:
  1. 구글 드라이브에 쌓인 원본 JPG 스프라이트 시트(순백색 #FFFFFF 배경)를 읽어옵니다.
  2. sj_archive_track_c_master_datapack.json의 프리셋 규격에 맞춰 정확히 조각냅니다.
     - 5등신 스탠딩: 1행 3열 (idle_prop, greet_wave, blush_reaction)
     - 여캐 2.5등신 미니어처: 2행 3열 (walk_front_diag ~ idle_front)
     - 남캐 2.5등신 미니어처: 1행 6열 (walk_front_diag ~ idle_front)
     - 공간 맞춤형 NPC: 2행 4열 (NPC 4명 x 2프레임 루프)
  3. [핵심] 단순 흰색 일괄 제거가 아니라 "모서리 Flood-Fill(BFS)" 방식으로
     캐릭터 바깥쪽 배경만 투명화하여, 흰 셔츠·흰 양말·눈동자 하이라이트가
     절대 구멍 나지 않도록 보호합니다.
  4. 외곽 1px 안티앨리어싱 페더링(흰 테두리 완화)을 거쳐 PNG 또는 경량 WebP로 저장하고,
     웹앱에서 바로 읽을 수 있는 manifest(slices_manifest.json)를 자동 생성합니다.

설치 필요 패키지 (Windows PowerShell / 터미널):
  pip install pillow numpy

실행 예시:
  python antigravity_slice_sprites.py ^
    --datapack ./sj_archive_track_c_master_datapack.json ^
    --input-dir "G:/내 드라이브/일러스트" ^
    --output-dir "./public/assets/sliced" ^
    --format webp ^
    --tolerance 24
"""

import argparse
import json
import os
from collections import deque
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image


def remove_white_bg_floodfill(
    img: Image.Image,
    tolerance: int = 24,
    feather_range: int = 16,
) -> Image.Image:
    """
    이미지 바깥 테두리에서 시작하는 4방향 BFS Flood-Fill로 순백색(#FFFFFF) 배경만 투명화.
    캐릭터 내부의 흰 셔츠, 눈 흰자, 크림색 소품은 세피아 펜선 안쪽에 갇혀 있으므로 100% 보존됨.
    """
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(np.float32)
    # 순백색(255, 255, 255)으로부터의 유클리드 거리 계산
    dist = np.sqrt(
        (255 - rgb[:, :, 0]) ** 2
        + (255 - rgb[:, :, 1]) ** 2
        + (255 - rgb[:, :, 2]) ** 2
    )

    is_bg_candidate = dist <= (tolerance + feather_range)
    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)

    q = deque()
    # 상·하·좌·우 가장자리 픽셀 중 배경 후보를 시작점으로 등록
    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    # BFS 확장 (순수 배경 후보 영역만 탐색, 어두운 세피아 펜선에서 자동 정지)
    while q:
        cy, cx = q.popleft()
        bg_mask[cy, cx] = True
        # 완전 배경(dist <= tolerance)인 픽셀에서만 인접 픽셀로 계속 확장
        if dist[cy, cx] <= tolerance:
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                    if is_bg_candidate[ny, nx]:
                        visited[ny, nx] = True
                        q.append((ny, nx))

    alpha = arr[:, :, 3].astype(np.float32)
    # 완전 배경은 alpha = 0
    hard_bg = bg_mask & (dist <= tolerance)
    alpha[hard_bg] = 0.0

    # 경계 1px 페더링 영역: 거리에 비례해 부드러운 반투명 처리 (흰 테두리 완화)
    if feather_range > 0:
        soft_edge = bg_mask & (dist > tolerance) & (dist <= tolerance + feather_range)
        ratio = (dist[soft_edge] - tolerance) / float(feather_range)
        alpha[soft_edge] = np.clip(ratio * 255.0, 0, 255)

    arr[:, :, 3] = alpha.astype(np.uint8)
    return Image.fromarray(arr, mode="RGBA")


def trim_and_pad_frame(
    frame: Image.Image,
    keep_bottom_baseline: bool = True,
    pad: int = 4,
) -> Image.Image:
    """
    투명 여백을 깔끔히 정리하되, keep_bottom_baseline=True이면 발끝 기준선을 유지하도록
    프레임 원본 크기를 보존하거나 필요 시 최소 여백만 남김.
    """
    if keep_bottom_baseline:
        return frame
    bbox = frame.getbbox()
    if not bbox:
        return frame
    cropped = frame.crop(bbox)
    out = Image.new("RGBA", (cropped.width + pad * 2, cropped.height + pad * 2), (0, 0, 0, 0))
    out.paste(cropped, (pad, pad))
    return out


def build_file_index(input_dir: Path) -> Dict[str, Path]:
    """하위 폴더 전체를 스캔해 파일명 -> 실제 경로 매핑 테이블 생성 (최신 수정본 우선)."""
    index: Dict[str, Path] = {}
    for p in input_dir.rglob("*"):
        if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            name = p.name
            if name not in index or p.stat().st_mtime > index[name].stat().st_mtime:
                index[name] = p
    return index


def _find_valley_cut(profile: np.ndarray, nominal: int, radius: int) -> int:
    """nominal +/- radius 범위에서 전경 픽셀이 가장 적은 골짜기(가급적 0구간 중앙)를 반환."""
    n = len(profile)
    lo = max(1, nominal - radius)
    hi = min(n - 1, nominal + radius)
    sub = profile[lo:hi]
    if len(sub) == 0:
        return max(1, min(n - 1, nominal))
    min_val = int(sub.min())
    mins = np.where(sub == min_val)[0] + lo
    # 가장 넓은 연속 최소 구간 중 nominal에 가장 가까운 구간 선택
    runs = []
    start = prev = int(mins[0])
    for v in mins[1:]:
        v = int(v)
        if v == prev + 1:
            prev = v
        else:
            runs.append((start, prev))
            start = prev = v
    runs.append((start, prev))
    best = min(runs, key=lambda r: (abs((r[0] + r[1]) * 0.5 - nominal) - (r[1] - r[0]) * 0.15))
    return int(round((best[0] + best[1]) * 0.5))


def _find_column_cuts(strip_fg: np.ndarray, cols: int) -> List[int]:
    """행 스트립에서 cols개 캐릭터 사이의 실제 흰색 여백 중심을 찾아 이웃 잘림/침범을 방지."""
    w = strip_fg.shape[1]
    if cols <= 1:
        return [0, w]

    col_sums = strip_fg.sum(axis=0)
    # 1) 연결된 가로 클러스터(캐릭터 실루엣) 검출 시도
    min_gap = max(6, w // (cols * 18))
    min_width = max(10, w // (cols * 9))
    occupied = col_sums > 0

    raw_segs = []
    in_seg = False
    seg_s = 0
    for x in range(w):
        if occupied[x] and not in_seg:
            in_seg = True
            seg_s = x
        elif not occupied[x] and in_seg:
            in_seg = False
            raw_segs.append([seg_s, x - 1])
    if in_seg:
        raw_segs.append([seg_s, w - 1])

    # 작은 틈(손·소품 분리 등)은 병합하고 미세 잡음 제거
    merged = []
    for s, e in raw_segs:
        if merged and (s - merged[-1][1] - 1) <= min_gap:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    clusters = [seg for seg in merged if (seg[1] - seg[0] + 1) >= min_width]

    if len(clusters) == cols:
        cuts = [0]
        for i in range(cols - 1):
            cuts.append(int(round((clusters[i][1] + clusters[i + 1][0]) * 0.5)))
        cuts.append(w)
        return cuts

    # 2) 폴백: 등분 지점 주변에서 가장 깨끗한 0-밸리 탐색
    cuts = [0]
    radius = max(12, int(round((w / cols) * 0.36)))
    for c in range(1, cols):
        nom = int(round(c * w / cols))
        cut = _find_valley_cut(col_sums, nom, radius)
        cut = max(cuts[-1] + 8, min(w - 8, cut))
        cuts.append(cut)
    cuts.append(w)
    return cuts


def _find_row_cuts(fg: np.ndarray, rows: int) -> List[int]:
    h = fg.shape[0]
    if rows <= 1:
        return [0, h]
    row_sums = fg.sum(axis=1)
    cuts = [0]
    radius = max(12, int(round((h / rows) * 0.22)))
    for r in range(1, rows):
        nom = int(round(r * h / rows))
        cut = _find_valley_cut(row_sums, nom, radius)
        cut = max(cuts[-1] + 8, min(h - 8, cut))
        cuts.append(cut)
    cuts.append(h)
    return cuts


def slice_grid(
    img_path: Path,
    rows: int,
    cols: int,
    out_dir: Path,
    frame_names: List[str],
    fmt: str = "webp",
    tolerance: int = 24,
    quality: int = 88,
) -> List[str]:
    """시트 전체 Flood-Fill 투명화 → 여백 밸리 기반 정밀 슬라이싱 → 0.94 발끝 기준선 정규화 저장."""
    out_dir.mkdir(parents=True, exist_ok=True)
    saved_files: List[str] = []

    with Image.open(img_path) as im:
        clean_sheet = remove_white_bg_floodfill(im, tolerance=tolerance)
        arr = np.array(clean_sheet)
        fg = arr[:, :, 3] > 24

        y_cuts = _find_row_cuts(fg, rows)
        raw_cells: List[Tuple[str, Image.Image, Tuple[int, int, int, int]]] = []

        idx = 0
        for r in range(rows):
            y0, y1 = y_cuts[r], y_cuts[r + 1]
            x_cuts = _find_column_cuts(fg[y0:y1, :], cols)
            for c in range(cols):
                if idx >= len(frame_names):
                    break
                x0, x1 = x_cuts[c], x_cuts[c + 1]
                cell = clean_sheet.crop((x0, y0, x1, y1))
                cell_arr = np.array(cell)
                ys, xs = np.where(cell_arr[:, :, 3] > 20)
                if len(ys) > 0:
                    bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                else:
                    bbox = (0, 0, cell.width, cell.height)
                raw_cells.append((frame_names[idx], cell, bbox))
                idx += 1

        # 같은 시트 내 전 포즈의 상대 비율(서기 vs 앉기)을 유지하면서 발끝을 정확히 0.94 기준선에 정렬
        max_h = max((b[3] - b[1]) for _, _, b in raw_cells) or 1
        max_w = max((b[2] - b[0]) for _, _, b in raw_cells) or 1
        is_standing = (rows == 1 and cols == 3)
        out_h = max(64, int(round(max_h / 0.88)))
        min_aspect = 0.60 if is_standing else 0.86
        out_w = max(64, int(round(max(max_w * 1.10, out_h * min_aspect))))
        baseline_y = int(round(out_h * 0.94))
        max_out_h = 760 if is_standing else 512

        for name, cell, bbox in raw_cells:
            cropped = cell.crop(bbox)
            sw, sh = cropped.size
            canvas = Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
            px = (out_w - sw) // 2
            py = max(2, baseline_y - sh)
            canvas.paste(cropped, (px, py), cropped)

            if canvas.height > max_out_h:
                scale = max_out_h / float(canvas.height)
                canvas = canvas.resize(
                    (max(1, int(round(canvas.width * scale))), max_out_h),
                    Image.Resampling.LANCZOS,
                )

            fname = f"{name}.{fmt}"
            save_path = out_dir / fname
            if fmt == "webp":
                canvas.save(save_path, format="WEBP", quality=quality, method=5)
            else:
                canvas.save(save_path, format="PNG", optimize=True)

            saved_files.append(str(save_path.as_posix()))

    return saved_files


def _slice_job(job: Tuple[str, str, int, int, str, List[str], str, int, int, str]):
    kind, key, rows, cols, img_path_s, frame_names, out_dir_s, fmt, tolerance, label = job
    files = slice_grid(
        Path(img_path_s),
        rows,
        cols,
        Path(out_dir_s),
        frame_names,
        fmt=fmt,
        tolerance=tolerance,
    )
    return kind, key, files, label


def process_datapack(
    datapack_path: Path,
    input_dir: Path,
    output_dir: Path,
    fmt: str = "webp",
    tolerance: int = 24,
    workers: int = 0,
) -> None:
    with open(datapack_path, "r", encoding="utf-8") as f:
        dp = json.load(f)

    file_index = build_file_index(input_dir)
    presets = dp["sprite_slicing_presets"]
    manifest = {"format": fmt, "characters": {}, "npcs": {}, "missing_files": []}
    jobs = []

    # 1. 공식 10인 캐릭터 (5등신 1x3 + 2.5등신 2x3 / 1x6)
    standing_preset = presets["standing_5head_1x3"]
    standing_names = [standing_preset["frame_map"][str(i)] for i in range(3)]

    for char in dp["characters"]:
        cid = char["id"]
        mini_preset = presets[char["mini_preset"]]
        mini_names = [
            mini_preset["frame_map"][str(i)]
            for i in range(mini_preset["rows"] * mini_preset["cols"])
        ]
        manifest["characters"][cid] = {}

        for theme_id, assets in char["themes"].items():
            manifest["characters"][cid][theme_id] = {}

            # 5등신 스탠딩
            st_file = assets.get("standing")
            if st_file and st_file in file_index:
                out = output_dir / "characters" / cid / theme_id / "standing"
                jobs.append((
                    "standing",
                    f"{cid}|{theme_id}",
                    standing_preset["rows"],
                    standing_preset["cols"],
                    str(file_index[st_file]),
                    standing_names,
                    str(out),
                    fmt,
                    tolerance,
                    f"{cid}/{theme_id} standing",
                ))
            elif st_file:
                manifest["missing_files"].append(st_file)

            # 2.5등신 미니어처
            mn_file = assets.get("mini")
            if mn_file and mn_file in file_index:
                out = output_dir / "characters" / cid / theme_id / "mini"
                jobs.append((
                    "mini",
                    f"{cid}|{theme_id}",
                    mini_preset["rows"],
                    mini_preset["cols"],
                    str(file_index[mn_file]),
                    mini_names,
                    str(out),
                    fmt,
                    tolerance,
                    f"{cid}/{theme_id} mini ({mini_preset['rows']}x{mini_preset['cols']})",
                ))
            elif mn_file:
                manifest["missing_files"].append(mn_file)

    # 2. 살아있는 공간 7종 맞춤형 NPC (2x4 -> NPC별 frame0, frame1)
    npc_preset = presets["npc_cast_4_2frame"]
    for scene in dp["scenes"]:
        sid = scene["scene_id"]
        npc_file = scene.get("npc_sheet")
        if npc_file and npc_file in file_index:
            out = output_dir / "npcs" / sid
            # row-major 순서: row0(col0~3) -> row1(col0~3)
            anchors_sorted = sorted(scene["npc_anchors"], key=lambda a: a["col"])
            frame_names = (
                [f"{a['id']}_f0" for a in anchors_sorted]
                + [f"{a['id']}_f1" for a in anchors_sorted]
            )
            jobs.append((
                "npc",
                sid,
                npc_preset["rows"],
                npc_preset["cols"],
                str(file_index[npc_file]),
                frame_names,
                str(out),
                fmt,
                tolerance,
                f"NPC {sid} (2x4)",
            ))
        elif npc_file:
            manifest["missing_files"].append(npc_file)

    max_workers = workers if workers > 0 else min(12, max(1, (os.cpu_count() or 4) - 2))
    print(f"총 {len(jobs)}개 시트 병렬 슬라이싱 시작 (workers={max_workers}, format={fmt}, tolerance={tolerance})", flush=True)

    done = 0
    if max_workers <= 1:
        for j in jobs:
            kind, key, files, label = _slice_job(j)
            done += 1
            if kind == "npc":
                manifest["npcs"][key] = files
            else:
                cid, tid = key.split("|", 1)
                manifest["characters"][cid][tid][kind] = files
            print(f"[{done}/{len(jobs)}] [OK] {label} -> {len(files)} frames", flush=True)
    else:
        with ProcessPoolExecutor(max_workers=max_workers) as pool:
            futs = [pool.submit(_slice_job, j) for j in jobs]
            for fut in as_completed(futs):
                kind, key, files, label = fut.result()
                done += 1
                if kind == "npc":
                    manifest["npcs"][key] = files
                else:
                    cid, tid = key.split("|", 1)
                    manifest["characters"][cid][tid][kind] = files
                print(f"[{done}/{len(jobs)}] [OK] {label} -> {len(files)} frames", flush=True)

    output_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = output_dir / "slices_manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print("\n=== 배치 슬라이싱 완료 ===", flush=True)
    print(f"매니페스트 저장: {manifest_path}", flush=True)
    if manifest["missing_files"]:
        print(f"로컬 폴더에서 찾지 못한 파일 ({len(manifest['missing_files'])}건): {manifest['missing_files'][:5]} ...", flush=True)


def main():
    parser = argparse.ArgumentParser(description="SJ 아카이브 스프라이트 자동 슬라이서 & 배경 투명화 도구")
    parser.add_argument("--datapack", required=True, help="sj_archive_track_c_master_datapack.json 경로")
    parser.add_argument("--input-dir", required=True, help="원본 JPG 이미지들이 들어있는 루트 폴더(구글 드라이브 동기화 폴더)")
    parser.add_argument("--output-dir", default="./public/assets/sliced", help="추출된 투명 PNG/WebP 저장 경로")
    parser.add_argument("--format", choices=["webp", "png"], default="webp", help="출력 포맷 (웹앱 경량화는 webp 권장)")
    parser.add_argument("--tolerance", type=int, default=24, help="흰색 배경 허용 오차 (기본 24, 18~28 권장)")
    parser.add_argument("--workers", type=int, default=0, help="병렬 워커 수 (0=자동)")
    args = parser.parse_args()

    process_datapack(
        Path(args.datapack),
        Path(args.input_dir),
        Path(args.output_dir),
        fmt=args.format,
        tolerance=args.tolerance,
        workers=args.workers,
    )


if __name__ == "__main__":
    main()
