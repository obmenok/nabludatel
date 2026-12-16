#!/usr/bin/env python3
"""
Generate lightweight virtual HTML stubs containing ONLY reader comments from archive/**/*.htm
so Pagefind can build a separate optional index (`pagefind_comments/`) toggled by the
"Искать также по комментариям читателей" checkbox on search.htm.
"""

from __future__ import annotations

import argparse
import html
import os
import re
from pathlib import Path

RE_TITLE = re.compile(r'data-pagefind-meta="title:([^"]+)"')
RE_YEAR = re.compile(r'data-pagefind-filter="Год">(\d{4})<')
RE_RUBRIC = re.compile(r'data-pagefind-filter="Рубрика">([^<]+)<')
MARKER_START = '<section class="vn-comments" id="comments" data-pagefind-ignore>'
MARKER_END = "</section>"
HEAD_END = "</div>"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--subdir", default="", help="Optional subpath under archive/ for fast local testing")
    args = parser.parse_args()

    base_archive = args.site / "archive"
    scan_dir = (base_archive / args.subdir) if args.subdir else base_archive
    out_dir = args.out
    out_dir.mkdir(parents=True, exist_ok=True)

    if not scan_dir.is_dir():
        print(f"No directory {scan_dir} found; skipping comments index.")
        return 0

    count = 0
    for root, _dirs, files in os.walk(scan_dir):
        for fn in files:
            if not fn.endswith(".htm"):
                continue
            p = Path(root) / fn
            txt = p.read_text(encoding="utf-8", errors="replace")
            i0 = txt.find(MARKER_START)
            if i0 < 0:
                continue
            i1 = txt.find(MARKER_END, i0)
            if i1 < 0:
                continue
            inner = txt[i0 + len(MARKER_START) : i1]
            # Strip vn-comments-head block
            h_end = inner.find(HEAD_END)
            if h_end >= 0:
                inner = inner[h_end + len(HEAD_END) :].strip()
            if not inner:
                continue

            head_chunk = txt[: min(len(txt), 6000)]
            mt = RE_TITLE.search(head_chunk)
            title = html.unescape(mt.group(1)) if mt else p.stem
            my = RE_YEAR.search(head_chunk)
            year = my.group(1) if my else ""
            mr = RE_RUBRIC.search(head_chunk)
            rubric = html.unescape(mr.group(1)) if mr else "Новости"

            rel = p.relative_to(args.site)
            dst = out_dir / rel
            dst.parent.mkdir(parents=True, exist_ok=True)

            pf_title = html.escape(f"💬 Комментарии: {title}", quote=True)
            year_tag = f'<span data-pagefind-filter="Год[data-v]" data-v="{html.escape(year, quote=True)}"></span>' if year else ""
            rub_tag = f'<span data-pagefind-filter="Рубрика[data-v]" data-v="{html.escape(rubric, quote=True)}"></span>'

            stub = (
                '<!DOCTYPE html>\n<html lang="ru"><head><meta charset="utf-8">'
                f"<title>{html.escape('💬 Комментарии: ' + title)}</title></head>\n"
                f'<body data-pagefind-meta="title:{pf_title}">\n'
                f"{year_tag}{rub_tag}\n"
                f"<main>{inner}</main>\n"
                "</body></html>\n"
            )
            dst.write_text(stub, encoding="utf-8")
            count += 1

    print(f"Prepared {count} comment-index stubs in {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
