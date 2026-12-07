#!/usr/bin/env python3
"""
Copy the "How to read the clock" and "Glossary" sections of README.md into
the in-page guide of index.html (between the guide:start / guide:end
markers), so the page and the README never disagree.

    pip install markdown
    python3 build_guide.py
"""
import pathlib
import re

import markdown

HERE = pathlib.Path(__file__).resolve().parent
readme = (HERE / "README.md").read_text(encoding="utf-8")
page_path = HERE / "index.html"
page = page_path.read_text(encoding="utf-8")

body = readme[readme.index("## How to read the clock"):readme.index("## Using it")]
body = body.replace("### Other words on the screen", "### Other words")
body = body.replace("The Python app in the parent\nfolder calculates it.",
                    "This project's Python app\ncalculates it.")
html = markdown.markdown(body, extensions=["tables"])


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"<.*?>", "", text).lower()).strip("-")


html = re.sub(r"<(h[23])>(.*?)</\1>",
              lambda m: f'<{m.group(1)} id="g-{slug(m.group(2))}">{m.group(2)}</{m.group(1)}>', html)
html = html.replace("<table>", '<div class="tw"><table>').replace("</table>", "</table></div>")

start, end = "<!-- guide:start -->", "<!-- guide:end -->"
i, j = page.index(start) + len(start), page.index(end)
page_path.write_text(page[:i] + "\n" + html + "\n" + page[j:], encoding="utf-8")
print(f"guide updated: {len(html)} characters")
