"""Run this before publishing: python stamp.py

Browsers keep a site's files for a while, so a returning visitor can get a new page with old
styles. This adds a short code made from each file's contents to every link to it. When a file
changes, its link changes too, and browsers fetch the new one straight away.
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
# Files are listed so that anything they link to is stamped before they are.
LINKS = [
    ("crowd.js", ["crowd-art.js"]),
    ("style.css", ["cards/ace.svg", "cards/back.svg"]),
    ("index.html", ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "style.css", "crowd.js", "portrait.js", "script.js", "photo.jpg", "cards/jack.svg", "cards/queen.svg", "cards/king.svg"]),
]


def code(name):
    data = (ROOT / name).read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()[:8]


for page, files in LINKS:
    path = ROOT / page
    text = path.read_bytes().decode("utf-8")
    for name in files:
        text, found = re.subn(r"(?<=[\"'(])" + re.escape(name) + r"(\?v=\w+)?(?=[\"')])", f"{name}?v={code(name)}", text)
        if not found:
            raise SystemExit(f"{page} has no link to {name}")
    path.write_bytes(text.encode("utf-8"))
    print(page, "stamped")
