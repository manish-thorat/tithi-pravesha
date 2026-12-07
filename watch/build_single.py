#!/usr/bin/env python3
"""
Bundle the Tithi Watch into ONE self-contained HTML file that can be shared
by email, chat or USB stick and opened by double-clicking.

    python3 build_single.py          ->  dist/tithi-watch.html

The calculation engine (astro.js) and the icon are inlined. The install /
offline-cache pieces (manifest.json, sw.js) are left out: they only work on
a website, not on a file someone opens from their downloads.
"""
import base64
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
page = (HERE / "index.html").read_text(encoding="utf-8")
engine = (HERE / "astro.js").read_text(encoding="utf-8")
icon = base64.b64encode((HERE / "icon.svg").read_bytes()).decode("ascii")

if "</script" in engine.lower():
    raise SystemExit("astro.js contains '</script', which would break inlining")


def swap(text, old, new):
    if text.count(old) != 1:
        raise SystemExit(f"expected exactly one occurrence of: {old[:60]!r}")
    return text.replace(old, new)


page = swap(page, '<script src="astro.js"></script>', "<script>\n" + engine + "</script>")
page = swap(page, '<link rel="manifest" href="manifest.json">\n', "")
page = swap(page, '<link rel="icon" href="icon.svg" type="image/svg+xml">',
            f'<link rel="icon" href="data:image/svg+xml;base64,{icon}">')
page = swap(page,
            '  if ("serviceWorker" in navigator && location.protocol === "https:") '
            'navigator.serviceWorker.register("sw.js").catch(() => {});\n', "")

out = HERE / "dist" / "tithi-watch.html"
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding="utf-8")
print(f"wrote {out.relative_to(HERE)} ({out.stat().st_size // 1024} KB)")
