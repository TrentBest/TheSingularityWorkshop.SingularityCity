#!/usr/bin/env python3
"""Stamp the shared StoryBuilder Jazz Hands return signature onto every Pages HTML document."""
from pathlib import Path
import re
import sys

STYLE = """<style id="singularity-jazz-hands-style">
#singularity-jazz-hands{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:7px 11px;border:1px solid #f4cf78;border-radius:999px;background:rgba(10,14,25,.94);color:#ffe6a3;text-decoration:none;box-shadow:0 0 22px #f4cf7833;font:800 10px/1.2 ui-monospace,Consolas,monospace;letter-spacing:.14em}
#singularity-jazz-hands .hands{display:inline-block;font:normal 22px/1 system-ui,sans-serif;transform-origin:50% 70%;animation:singularity-jazz 1.8s ease-in-out infinite}
@keyframes singularity-jazz{0%,100%{transform:rotate(-9deg) scale(1)}50%{transform:rotate(9deg) scale(1.12)}}
@media(prefers-reduced-motion:reduce){#singularity-jazz-hands .hands{animation:none}}
@media(max-width:520px){#singularity-jazz-hands{left:7px;bottom:7px}}
</style>"""
MARK = '<a id="singularity-jazz-hands" href="https://trentbest.github.io/StoryBuilder/" aria-label="Jazz hands: return to the StoryBuilder Workshop archive"><span class="hands" aria-hidden="true">👐</span><span>JAZZ HANDS</span></a>'

def stamp(root: Path) -> int:
    pages = sorted(root.rglob("*.html"))
    if not pages:
        raise RuntimeError(f"No HTML pages found under {root}")
    for page in pages:
        source = page.read_text(encoding="utf-8")
        if 'id="singularity-jazz-hands-style"' not in source:
            source, count = re.subn(r"</head>", STYLE + chr(10) + "</head>", source, count=1, flags=re.IGNORECASE)
            if count != 1:
                raise RuntimeError(f"Missing </head> in {page}")
        if 'id="singularity-jazz-hands"' not in source:
            source, count = re.subn(r"</body>", MARK + chr(10) + "</body>", source, count=1, flags=re.IGNORECASE)
            if count != 1:
                raise RuntimeError(f"Missing </body> in {page}")
        page.write_text(source, encoding="utf-8")
    missing = [str(p) for p in pages if 'id="singularity-jazz-hands"' not in p.read_text(encoding="utf-8") or 'id="singularity-jazz-hands-style"' not in p.read_text(encoding="utf-8")]
    if missing:
        raise RuntimeError("Jazz Hands signature missing from: " + ", ".join(missing))
    return len(pages)

if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
    count = stamp(root)
    print(f"JAZZ_HANDS_STAMPED={count}")
