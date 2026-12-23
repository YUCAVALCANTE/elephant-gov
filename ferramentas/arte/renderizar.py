"""Gera as imagens do jogo a partir dos desenhos em SVG (couro, elefante, ajudantes, cena).
Uso: python3 ferramentas/arte/renderizar.py   (precisa de Node com Playwright e do Pillow)
Saída em img/: cena.webp, og.png, camadas da Elephant (corpo, cabeça, olho, orelha), Rafa, Dra. Celeste e retratos."""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from couro import defs, fundo, VERDE, OURO
from elefante import elefante
from ajudantes import calau, hipopotamo
from cena import cena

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

def svg(vb, w, h, corpo):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}">{corpo}</svg>'

# cena da capa
foto("cena", cena(), 1440, 860, 1, False, 80)
foto("cena-fundo", cena("cv", vivo=True), 1440, 860, 1, False, 80)
# imagem de compartilhamento (1200 x 630)
og = cena().replace('width="1440" height="860"', 'width="1200" height="717"', 1)
foto("og", f'<div style="width:1200px;height:630px;overflow:hidden;position:relative">{og}<div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(transparent,#0c1f17 70%)"></div><p style="position:absolute;left:56px;bottom:30px;margin:0;font:700 46px Libre Caslon Text;color:#e9c66c">Elephant.gov <span style="font-weight:400;font-size:28px;color:#efe2bd">· governança de dados e IA, jogando</span></p></div>', 1200, 630, 1, False, 84, formato="jpg")

# Elephant em camadas (mesmo quadro: as camadas se encaixam umas sobre as outras)
VB_E, W_E, H_E = "-244 -364 572 382", 572, 382
for parte in ("corpo", "cabeca", "olho", "orelha"):
    corpo = elefante("e" + parte[:2], parte=parte)
    if parte == "olho": corpo = defs("eo") + corpo
    foto(f"elefante-{parte}", svg(VB_E, W_E, H_E, corpo), W_E, H_E, 1.4)
# pose alegre (tromba erguida), trocada pela cabeça normal quando a pessoa acerta
foto("elefante-cabeca-alegre", svg(VB_E, W_E, H_E, elefante("eal", parte="cabeca", alegre=True)), W_E, H_E, 1.4)
# pose pensando (tromba enrolada no queixo, quando a pessoa erra) e pose com a ficha (ao abrir uma missão)
foto("elefante-cabeca-pensa", svg(VB_E, W_E, H_E, elefante("epe", parte="cabeca", pose="pensa")), W_E, H_E, 1.4)
foto("elefante-cabeca-ficha", svg(VB_E, W_E, H_E, elefante("efi", parte="cabeca", pose="ficha")), W_E, H_E, 1.4)
foto("elefante", svg(VB_E, W_E, H_E, elefante("ef")), W_E, H_E, 1)
# pedaço de estante do Arquivo, atrás da Elephant nas telas de missão (computador)
from cena import estante
from couro import peca, cego
_base = peca("es", "M0 300 H420 V520 H0Z", "#4a3020", fio=2.4) + cego("es", "".join(f'<rect x="{x}" y="322" width="118" height="176" fill="none" stroke="#24160a" stroke-width="2.4"/>' for x in (18, 151, 284)))
foto("estante-lado", svg("0 0 420 520", 420, 520, defs("es") + estante("es", 0, 420, 0, 304, prat=2, seed=5) + _base), 420, 520, 1.4)
# ajudantes
foto("rafa", svg("-156 -272 362 286", 362, 286, calau("ra")), 362, 286, 1.4)
foto("celeste", svg("-218 -262 584 276", 584, 276, hipopotamo("hc")), 584, 276, 1)

# retratos para as falas: medalhão de couro verde com filete de ouro e a cabeça do bicho
def retrato(nome, vb, desenho, k):
    corpo = (defs(k) + f'<clipPath id="{k}-c"><circle cx="100" cy="100" r="92"/></clipPath>'
             f'<g clip-path="url(#{k}-c)">{fundo(k, 200, 200, "#1f4a3a")}<svg x="0" y="0" width="200" height="200" viewBox="{vb}">{desenho}</svg></g>'
             f'<g filter="url(#{k}-ouro)"><circle cx="100" cy="100" r="94" fill="none" stroke="url(#{k}-og)" stroke-width="5"/></g>')
    foto(f"retrato-{nome}", svg("0 0 200 200", 200, 200, corpo), 200, 200, 2)  # 400 px: nítido em telas de alta densidade
from retratos import elephant_frente, celeste_frente
retrato("elephant", "0 0 200 200", elephant_frente("re"), "rq")
retrato("rafa", "26 -300 196 196", calau("rr"), "rw")
retrato("celeste", "0 0 200 200", celeste_frente("rc"), "rx")
