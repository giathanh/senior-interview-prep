"""Refresh CSS and JavaScript versions in index.html before publishing."""
import hashlib
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
index = root / "index.html"


def version(match):
    prefix, asset = match.groups()
    digest = hashlib.sha256((root / asset).read_bytes()).hexdigest()
    return f"{prefix}{asset}?v={digest[:12]}"


html = index.read_text(encoding="utf-8")
updated = re.sub(
    r'((?:href|src)=")(assets/[\w./-]+\.(?:css|js))(?:\?v=[\w.-]+)?(?=")',
    version,
    html,
)
if updated != html:
    index.write_text(updated, encoding="utf-8")
