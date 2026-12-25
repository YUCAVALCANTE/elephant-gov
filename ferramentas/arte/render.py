"""Fotografa um desenho em SVG com o Chromium (render.cjs) e grava em img/. Usado por renderizar.py e casaforte.py."""
import subprocess, tempfile
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).parent
IMG = AQUI.parent.parent / "img"
TMP = Path(tempfile.mkdtemp())
FONTES = (AQUI.parent.parent / "fontes").as_uri()
CSS = f"<style>@font-face{{font-family:'Libre Caslon Text';src:url({FONTES}/libre-caslon-text-latin-400-normal.woff2)}}@font-face{{font-family:'Libre Caslon Text';font-weight:700;src:url({FONTES}/libre-caslon-text-latin-700-normal.woff2)}}html,body{{margin:0;background:transparent}}svg{{display:block}}</style>"

def foto(nome, svg, w, h, escala=1, transparente=True, qualidade=82, formato="webp"):
    html = TMP / f"{nome}.html"
    html.write_text(f"<!doctype html><html><head><meta charset='utf-8'>{CSS}</head><body>{svg}</body></html>", encoding="utf-8")
    png = TMP / f"{nome}.png"
    subprocess.run(["node", str(AQUI / "render.cjs"), str(html), str(png), str(w), str(h), str(escala), "1" if transparente else "0"], check=True)
    im = Image.open(png)
    if formato == "png":
        im.save(IMG / f"{nome}.png")
    elif formato == "jpg":
        im.convert("RGB").save(IMG / f"{nome}.jpg", quality=qualidade)
    else:
        im.save(IMG / f"{nome}.webp", quality=qualidade, method=6)
    print(nome, im.size)
