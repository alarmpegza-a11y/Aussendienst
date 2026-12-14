"""Baut aus index.html und allen Quelldateien eine einzige HTML-Datei (dist/PE_Aussendienst.html).
Aufruf:  python3 build.py
"""
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf-8")

def local(p):
    return root / p.split("?")[0]  # Versionsnummer (?v=...) gehört nicht zum Dateinamen
def css(m):
    return "<style>\n" + local(m.group(1)).read_text(encoding="utf-8") + "\n</style>"
def js(m):
    if m.group(1).startswith("http"):
        return m.group(0)  # externe CDN-Skripte (Firebase) bleiben als Verweis
    code = local(m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script")
    return "<script>\n" + code + "\n</script>"

html = re.sub(r'<link rel="stylesheet" href="((?:vendor|src)/[^"]+)">', css, html)
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
out = root / "dist" / "PE_Aussendienst.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"OK: {out} ({out.stat().st_size/1024:.0f} KB)")
