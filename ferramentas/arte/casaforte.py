"""A Casa-Forte, embaixo do Arquivo Atlas: o lugar do nível avançado, na mesma marchetaria de couro da capa.
Um corte da construção em dois andares: em cima a bancada de prova e o gabinete do autômato; no vão, o sino, com a corda
que desce até a Elephant; embaixo o cofre dos titulares, a balança dos riscos e a mesa do dossiê.
Uso: python3 ferramentas/arte/casaforte.py   (gera img/casa-forte.webp e as seis estações, usadas no celular e nas alas)"""
import math
import random
from ajudantes import calau, hipopotamo
from cena import moldura
from couro import CREME, SANGUE, cego, defs, fundo, ouro, papel, peca
from elefante import elefante

W, H = 1440, 1120
PISO1, PISO2 = 512, 1000        # onde se pisa em cada andar
PEDRA, PEDRA2, VAO = "#3a4a40", "#31413a", "#14271f"
MAD, MAD_E, MAD_C = "#7a4f26", "#4a3020", "#8e5f2c"
LATAO = "#b8862e"

def pedras(k, x0, x1, y0, y1, seed=2, cor=PEDRA):
    """Parede de blocos de pedra: couro cinza-esverdeado com as juntas marcadas a ferro seco."""
    r = random.Random(seed)
    s = peca(k, f"M{x0} {y0} H{x1} V{y1} H{x0}Z", cor, fio=0)
    j, claros, y, fila = "", "", y0, 0
    while y < y1 - 4:
        h = min(58, y1 - y)
        x = x0 - (46 if fila % 2 else 0)
        while x < x1:
            w = r.choice([84, 96, 112, 128])
            a, b = max(x, x0), min(x + w, x1)
            if b - a > 14 and r.random() < .22: claros += f'<rect x="{a+3:.0f}" y="{y+3:.0f}" width="{b-a-6:.0f}" height="{h-6:.0f}" rx="4" fill="{r.choice(["#46574c", "#2c3b34", "#4a5548"])}"/>'
            if x > x0: j += f"M{x:.0f} {y:.0f} V{y+h:.0f} "
            x += w
        j += f"M{x0} {y+h:.0f} H{x1} "
        y += h; fila += 1
    return s + (peca(k, "", "none", claros, fio=0) if claros else "") + cego(k, f'<path d="{j}" stroke="#16231d" stroke-width="3" fill="none"/>')

def arco(k, x0, x1, topo, base, fundo_cor=VAO):
    """Nicho em arco, com as aduelas em volta e um filete de ouro."""
    r = (x1 - x0) / 2; cx = (x0 + x1) / 2; ym = topo + r
    d = f"M{x0} {base} V{ym:.0f} A{r:.0f} {r:.0f} 0 0 1 {x1} {ym:.0f} V{base}Z"
    R = r + 34
    s = peca(k, f"M{x0-34} {base} V{ym:.0f} A{R:.0f} {R:.0f} 0 0 1 {x1+34} {ym:.0f} V{base}Z", "#55604f", fio=0)
    s += peca(k, d, fundo_cor, fio=2.2)
    n = max(7, int(r / 16)); j = ""
    for i in range(n + 1):
        a = math.pi * i / n
        j += f"M{cx - r*math.cos(a):.1f} {ym - r*math.sin(a):.1f} L{cx - R*math.cos(a):.1f} {ym - R*math.sin(a):.1f} "
    for y in range(int(ym) + 50, int(base), 50): j += f"M{x0-34} {y} H{x0} M{x1} {y} H{x1+34} "
    return s + cego(k, f'<path d="{j}" stroke="#1b2a22" stroke-width="3" fill="none"/>')

def luz(k, cx, cy, r, forca=.5):
    i = f"{k}-lz{int(cx)}{int(cy)}"
    return f'<radialGradient id="{i}"><stop offset="0" stop-color="#ffd98a" stop-opacity="{forca}"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{i})"/>'

def lampiao(k, x, y, fio=60):
    s = cego(k, f'<path d="M{x} {y-fio} V{y}" stroke="#120d06" stroke-width="3"/>') + luz(k, x, y + 30, 150, .42)
    s += peca(k, f"M{x-20} {y+8} H{x+20} L{x+15} {y+52} H{x-15}Z", "#f0cf7a", fio=2.4)
    return s + ouro(k, f'<path d="M{x-24} {y+8} L{x-12} {y-6} H{x+12} L{x+24} {y+8}Z M{x-18} {y+52} H{x+18} V{y+60} H{x-18}Z" fill="OURO"/><path d="M{x} {y+8} L{x+.8} {y+52}" stroke="OURO" stroke-width="2"/>')

def folha(k, x, y, w, h, rot=0, linhas=4, selo=False):
    s = f'<g transform="rotate({rot} {x} {y})">' + papel(k, f'<path d="M{x} {y} H{x+w} V{y+h} H{x}Z" fill="{CREME}"/>')
    s += "".join(f'<path d="M{x+7} {y+10+i*(h-16)/linhas:.1f} H{x+w-(8 if i%2 else 18)}" stroke="#7a6a4c" stroke-width="2"/>' for i in range(linhas))
    if selo: s += peca(k, f"M{x+w-22} {y+h-14} a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0Z", SANGUE, fio=1)
    return s + "</g>"

# ---------- as seis estações, desenhadas em volta de (0,0) = meio do piso ----------
def bancada(k):
    """Bancada de prova: a mesa do ensaiador, com a lupa grande sobre as fichas, duas bandejas e o contrato lacrado."""
    s = peca(k, "M-226 -118 H226 V-92 H-226Z", MAD_C, fio=2)
    s += peca(k, "M-206 -92 H-172 V0 H-206Z M172 -92 H206 V0 H172Z", MAD_E, fio=1.4) + peca(k, "M-172 -92 H172 V-58 H-172Z", MAD, fio=1.4)
    s += cego(k, '<path d="M-56 -92 V-58 M56 -92 V-58 M-172 -26 H172" stroke="#24160a" stroke-width="4"/>') + ouro(k, '<circle cx="-114" cy="-75" r="6" fill="OURO"/><circle cx="0" cy="-75" r="6" fill="OURO"/><circle cx="114" cy="-75" r="6" fill="OURO"/>')
    # painel de ferramentas na parede: pinças, carimbo, martelo de selo
    s += peca(k, "M-206 -326 H-30 V-222 H-206Z", "#5a3818", fio=2)
    s += '<g transform="translate(-10 4)">' + ouro(k, '<path d="M-176 -312 l10 66 l10 -66 M-128 -314 v40 M-140 -274 h24 v22 h-24Z M-84 -314 v52 M-102 -314 h36 v18 h-36Z M-42 -312 a11 11 0 1 1 .1 0 M-42 -290 v44" stroke="OURO" stroke-width="5" fill="none" stroke-linecap="round"/>') + "</g>"
    # bandejas: a que passa e a que fica
    for x, c in ((-206, "#2a5a47"), (70, SANGUE)):
        s += "".join(folha(k, x + 14 + i * 26, -152 - (i % 2) * 5, 22, 30, 0, 3) for i in range(4))
        s += peca(k, f"M{x} -138 H{x+126} L{x+118} -118 H{x+8}Z", c, fio=2)
    # lupa de braço sobre um registro
    s += folha(k, -52, -150, 92, 34, -2, 2)
    s += ouro(k, '<path d="M54 -118 V-196 L14 -230" stroke="OURO" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M36 -118 h36 v-8 h-36Z" fill="OURO"/>')
    s += f'<circle cx="-18" cy="-196" r="50" fill="#dcefe0" fill-opacity=".34"/><path d="M-50 -214 a40 40 0 0 1 30 -22" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>'
    s += "".join(f'<path d="M-52 {-208+i*17} h{66-i*12}" stroke="#2b2116" stroke-width="5"/>' for i in range(3)) + f'<circle cx="8" cy="-174" r="7" fill="{SANGUE}"/>'
    s += ouro(k, '<circle cx="-18" cy="-196" r="52" stroke="OURO" stroke-width="9" fill="none"/>')
    # contrato na parede
    return s + folha(k, 104, -322, 84, 116, 3, 7, True) + ouro(k, '<circle cx="146" cy="-314" r="5" fill="OURO"/>')

def sino(k, corda=300):
    """Sino de alarme; (0,0) = ponto do teto."""
    s = peca(k, "M-88 0 H88 V24 H-88Z", MAD_E, fio=2) + ouro(k, '<path d="M-14 24 V48 M14 24 V48" stroke="OURO" stroke-width="7"/>')
    s += cego(k, f'<path d="M0 168 C6 210 -5 {200+corda*.3:.0f} 0 {200+corda}" stroke="#20150a" stroke-width="10" fill="none"/>') + f'<path d="M0 168 C6 210 -5 {200+corda*.3:.0f} 0 {200+corda}" stroke="#c9ad72" stroke-width="6" stroke-dasharray="9 3" fill="none"/>'
    s += peca(k, f"M-13 {190+corda} H13 L20 {232+corda} H-20Z", SANGUE, fio=2)
    s += ouro(k, '<circle cx="0" cy="166" r="15" fill="OURO"/>')
    s += peca(k, "M-26 52 C-26 40 26 40 26 52 C50 74 54 116 82 150 H-82 C-54 116 -50 74 -26 52Z", LATAO, fio=3)
    s += ouro(k, '<path d="M-86 148 H86 V164 H-86Z" fill="OURO"/><path d="M-46 98 C-20 106 20 106 46 98 M-58 118 C-24 128 24 128 58 118" stroke="OURO" stroke-width="4" fill="none"/>')
    return s + '<path d="M-40 78 C-44 104 -52 124 -62 138" stroke="#fff3c8" stroke-opacity=".55" stroke-width="7" fill="none" stroke-linecap="round"/>' + ouro(k, '<path d="M-112 92 q-18 26 -8 54 M-136 84 q-26 36 -10 76 M112 92 q18 26 8 54 M136 84 q26 36 10 76" stroke="OURO" stroke-width="4" fill="none" stroke-linecap="round"/>')

def cofre(k, r=176):
    """Porta redonda da casa-forte; (0,0) = centro da porta."""
    s = f'<circle r="{r+30}" fill="#0a130f" opacity=".55"/>'
    c = lambda q: f"M{-q} 0 a{q} {q} 0 1 1 {2*q} 0 a{q} {q} 0 1 1 {-2*q} 0Z"
    s += peca(k, c(r + 22), "#6b6455", fio=3)
    s += ouro(k, "".join(f'<circle cx="{(r+10)*math.cos(a):.1f}" cy="{(r+10)*math.sin(a):.1f}" r="6" fill="OURO"/>' for a in [math.pi * i / 12 for i in range(24)]))
    s += peca(k, c(r - 6), "#8c8574", fio=3)
    for i in range(8):
        a = math.pi * i / 4 + math.pi / 8
        s += f'<g transform="rotate({math.degrees(a):.1f})">' + peca(k, f"M{r-70} -13 H{r-4} V13 H{r-70}Z", LATAO, fio=2) + "</g>"
    s += peca(k, c(r - 62), "#5a5546", fio=3)
    # oito pequenas fechaduras: uma por titular
    s += ouro(k, "".join(f'<circle cx="{(r-90)*math.cos(a):.1f}" cy="{(r-90)*math.sin(a):.1f}" r="8" fill="none" stroke="OURO" stroke-width="3"/>' for a in [math.pi * i / 4 for i in range(8)]))
    # volante
    s += ouro(k, '<circle r="52" fill="none" stroke="OURO" stroke-width="11"/>' + "".join(f'<path d="M0 0 L{74*math.cos(a):.1f} {74*math.sin(a):.1f}" stroke="OURO" stroke-width="9" stroke-linecap="round"/><circle cx="{76*math.cos(a):.1f}" cy="{76*math.sin(a):.1f}" r="9" fill="OURO"/>' for a in [math.pi / 6 + .06 + math.pi * i / 3 for i in range(6)]) + '<circle r="19" fill="OURO"/>')
    s += '<circle r="9" fill="#2b1d10"/>'
    # dobradiças
    return s + "".join(peca(k, f"M{-r-40} {y-20} H{-r+4} V{y+20} H{-r-40}Z", "#6b6455", fio=2) for y in (-92, 92))

def engrenagem(k, x, y, r, n=10, cor=LATAO):
    p = []
    for i in range(n * 4):
        a = 2 * math.pi * i / (n * 4); q = r if i % 4 < 2 else r * .8
        p.append(f"{x+q*math.cos(a):.1f} {y+q*math.sin(a):.1f}")
    return peca(k, "M" + " L".join(p) + "Z", cor, fio=1.8) + f'<circle cx="{x}" cy="{y}" r="{r*.3:.1f}" fill="#1c120a"/>'

def automato(k):
    """Gabinete do autômato: um rosto de latão atrás do vidro, engrenagens à mostra e a ficha que ele cospe."""
    s = peca(k, "M-150 -330 L0 -392 L150 -330 V-306 H-150Z", MAD_E, fio=2.4) + ouro(k, '<circle cx="0" cy="-346" r="13" fill="none" stroke="OURO" stroke-width="4"/><path d="M0 -355 V-346 L7 -341" stroke="OURO" stroke-width="3" fill="none"/>')
    s += peca(k, "M-138 -306 H138 V0 H-138Z", MAD, fio=2.4) + peca(k, "M-104 -284 H104 V-140 H-104Z", "#10241c", fio=3)
    s += luz(k, 0, -212, 96, .3)
    # busto
    s += peca(k, "M-62 -140 C-62 -172 -30 -178 -16 -182 H16 C30 -178 62 -172 62 -140Z", "#2a5a47", fio=2)
    s += peca(k, "M-34 -252 C-34 -286 34 -286 34 -252 V-214 C34 -188 -34 -188 -34 -214Z", LATAO, fio=2.4)
    s += '<circle cx="-14" cy="-236" r="8.5" fill="#f4e6bd"/><circle cx="14" cy="-236" r="8.5" fill="#f4e6bd"/><circle cx="-12" cy="-235" r="4" fill="#1c120a"/><circle cx="16" cy="-235" r="4" fill="#1c120a"/>'
    s += cego(k, '<path d="M-15 -208 H15 M-9 -212 V-204 M0 -212 V-204 M9 -212 V-204" stroke="#3a2608" stroke-width="3"/>') + ouro(k, '<path d="M0 -276 V-292 M-6 -294 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" stroke="OURO" stroke-width="3" fill="OURO"/>')
    # engrenagens e a boca de fichas
    s += peca(k, "M-116 -122 H36 V-24 H-116Z", "#1c120a", fio=2) + engrenagem(k, -78, -72, 34, 10) + engrenagem(k, -20, -86, 24, 8, "#8c8574") + engrenagem(k, 8, -48, 20, 8)
    s += ouro(k, '<path d="M56 -112 H118 V-98 H56Z" fill="OURO"/>') + folha(k, 64, -100, 46, 58, 4, 4) + f'<circle cx="98" cy="-54" r="6" fill="{SANGUE}"/>'
    return s + ouro(k, '<circle cx="87" cy="-22" r="7" fill="OURO"/>') + peca(k, "M-150 -8 H150 V0 H-150Z", MAD_E, fio=1.4)

def balanca(k):
    """Balança dos riscos: de um lado os pesos, do outro o cadeado (o controle)."""
    s = peca(k, "M-74 0 H74 L56 -22 H-56Z", MAD_E, fio=2) + ouro(k, '<path d="M-9 -22 L-6 -286 H6 L9 -22Z" fill="OURO"/><circle cx="0" cy="-300" r="16" fill="OURO"/>')
    s += f'<g transform="rotate(-7 0 -286)">' + ouro(k, '<path d="M-138 -290 Q0 -316 138 -290 L138 -280 Q0 -302 -138 -280Z" fill="OURO"/>') + '</g>'
    for x, y in ((-137, -269), (137, -303)):
        s += cego(k, f'<path d="M{x} {y} L{x-46} {y+124} M{x} {y} L{x+46} {y+124}" stroke="#d9ae52" stroke-width="2.4" fill="none"/>')
        s += peca(k, f"M{x-58} {y+122} H{x+58} C{x+48} {y+158} {x-48} {y+158} {x-58} {y+122}Z", LATAO, fio=2.4)
    s = s.replace("</g></g>", "</g></g>")
    s += peca(k, "M-176 -147 V-184 H-140 V-147Z", "#4a453c", fio=1.6) + peca(k, "M-134 -147 V-208 H-98 V-147Z", SANGUE, fio=1.6) + ouro(k, '<path d="M-164 -184 v-9 h12 v9 M-122 -208 v-9 h12 v9" stroke="OURO" stroke-width="4" fill="none"/>')
    s += ouro(k, '<path d="M120 -222 v-16 a17 17 0 0 1 34 0 v16" stroke="OURO" stroke-width="6" fill="none"/>') + peca(k, "M110 -224 H164 V-181 H110Z", "#2a5a47", fio=2) + ouro(k, '<circle cx="137" cy="-206" r="5" fill="OURO"/><path d="M137 -204 l.8 12" stroke="OURO" stroke-width="4"/>')
    return s

def mesa(k):
    """Mesa do dossiê: a pasta aberta com as nove peças em abas, o abajur e o carimbo do comitê."""
    s = peca(k, "M-196 -132 H196 V-108 H-196Z", "#8e5f2c", fio=2.4) + peca(k, "M-176 -108 H176 V-74 H-176Z", MAD, fio=1.6)
    s += peca(k, "M-168 -74 H-140 L-146 0 H-162Z M140 -74 H168 L162 0 H146Z", MAD_E, fio=1.4) + ouro(k, '<path d="M-26 -91 L26 -90.2" stroke="OURO" stroke-width="6" stroke-linecap="round"/>')
    s += peca(k, "M-112 -132 L-96 -204 H78 L94 -132Z", SANGUE, fio=2.4)
    s += papel(k, f'<path d="M-98 -136 L-84 -198 H-12 L-10 -136Z M-4 -136 L-6 -198 H66 L80 -136Z" fill="{CREME}"/>')
    s += "".join(f'<path d="M{-80-i*3.4:.0f} {-184+i*13} H-20 M4 {-184+i*13} H{58+i*3.4:.0f}" stroke="#7a6a4c" stroke-width="2.4"/>' for i in range(4))
    cores = ["#2a5a47", "#b07a36", "#6e3328", "#4a453c", "#d9ae52", "#244034", "#8a6a3a", "#8c8574", SANGUE]
    s += peca(k, "", "none", "".join(f'<path d="M{-92+i*18.6:.1f} -204 v-13 h15 v13Z" fill="{c}"/>' for i, c in enumerate(cores)), fio=0)
    # abajur de latão e a luz
    s += luz(k, 142, -210, 150, .45) + ouro(k, '<path d="M120 -132 H166 V-140 H120Z" fill="OURO"/><path d="M143 -138 L144 -216" stroke="OURO" stroke-width="6"/>') + peca(k, "M108 -214 H178 L162 -254 H124Z", "#2a6a4f", fio=2.4)
    # carimbo
    return s + peca(k, "M-170 -132 V-144 H-134 V-132Z", MAD_E, fio=1.6) + ouro(k, '<path d="M-157 -144 L-155 -172 H-149 L-147 -144Z" fill="OURO"/><circle cx="-152" cy="-178" r="10" fill="OURO"/>')

def g(x, y, corpo, e=1): return f'<g transform="translate({x} {y}) scale({e})">{corpo}</g>'

def piso(k, x0, x1, y, h, seed=1):
    r = random.Random(seed)
    s = peca(k, f"M{x0} {y} H{x1} V{y+h} H{x0}Z", MAD_E, fio=0)
    xs, x = [], x0 + 90
    while x < x1 - 20: xs.append(x); x += r.choice([150, 190, 230])
    s += cego(k, "".join(f'<path d="M{x} {y+4} v{h-6}" stroke="#24160a" stroke-width="2.4"/>' for x in xs))
    return s + ouro(k, f'<path d="M{x0} {y+1.5} L{x1} {y+2.4}" stroke="OURO" stroke-width="2.6"/>' + "".join(f'<circle cx="{x}" cy="{y+13}" r="2" fill="OURO"/>' for x in range(x0 + 24, x1 - 10, 32)))

def cena(k="cf"):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">' + defs(k) + fundo(k, W, H)
    s += pedras(k, 44, W - 44, 44, PISO1, 2) + pedras(k, 44, W - 44, PISO1 + 40, PISO2, 5, PEDRA2)
    # nichos do andar de cima
    s += arco(k, 92, 584, 96, PISO1) + arco(k, 860, 1340, 80, PISO1)
    # vão central, aberto entre os andares: por ele desce a corda do sino
    s += peca(k, f"M640 44 H804 V{PISO2} H640Z", "#0f1f18", fio=0) + ouro(k, f'<path d="M640 44 L641 {PISO1} M804 44 V{PISO1}" stroke="OURO" stroke-width="2.4"/>')
    # nichos de baixo
    s += arco(k, 1024, 1366, 620, PISO2)
    s += piso(k, 44, 640, PISO1, 40, 4) + piso(k, 804, W - 44, PISO1, 40, 9)
    # guarda-corpo do vão
    for x0, x1 in ((586, 640), (804, 858)):
        s += ouro(k, f'<path d="M{x0} {PISO1-78} H{x1} M{x0} {PISO1-74} H{x1}" stroke="OURO" stroke-width="5"/>' + "".join(f'<path d="M{x} {PISO1-76} L{x+.8} {PISO1}" stroke="OURO" stroke-width="4"/>' for x in range(x0 + 6, x1, 21)))
    s += lampiao(k, 372, 154, 56) + lampiao(k, 906, 204, 60) + lampiao(k, 906, 618, 66)
    s += g(338, PISO1, bancada(k)) + g(1120, PISO1, automato(k), 1)
    s += f'<g transform="translate(936 {PISO1}) scale(.5)">{calau(k + "c", ficha=True)}</g>'
    # andar de baixo
    s += piso(k, 44, W - 44, PISO2, H - 44 - PISO2, 3)
    s += g(262, 782, cofre(k), .98)
    s += g(722, 44, sino(k, 632))
    s += g(906, PISO2, balanca(k), .8)
    s += g(1200, PISO2, mesa(k), .82)
    s += f'<g transform="translate({722-222} {PISO2}) scale(.72)">{elefante(k + "e")}</g>'
    s += f'<g transform="translate(1108 {PISO2+58}) scale(.4)">{hipopotamo(k + "h")}</g>'
    return s + moldura(k, W, H) + "</svg>"

def nicho(nome):
    """Uma estação sozinha no seu arco, para a ala da página e para o celular."""
    k, w, h = "n" + nome[:2], 760, 620
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">' + defs(k) + fundo(k, w, h) + pedras(k, 0, w, 0, h, len(nome) + 3)
    s += arco(k, 74, w - 74, 48, 556, "#17302a" if nome != "cofre" else VAO)
    if nome == "bancada": s += lampiao(k, 380, 112, 64) + g(380, 556, bancada(k), 1.18)
    if nome == "cofre": s += g(392, 316, cofre(k), 1.12)
    if nome == "sino": s += luz(k, 380, 250, 260, .3) + g(380, 60, sino(k, 200), 1.12)
    if nome == "automato": s += g(380, 556, automato(k), 1.14)
    if nome == "balanca": s += luz(k, 380, 250, 260, .22) + g(380, 556, balanca(k), 1.4)
    if nome == "mesa": s += g(400, 556, mesa(k), 1.42)
    s += piso(k, 0, w, 556, 64, len(nome))
    if nome == "automato": s += f'<g transform="translate(150 560) scale(.62)">{calau(k + "c", ficha=True)}</g>'
    return s + "</svg>"

if __name__ == "__main__":
    import sys
    from render import foto
    so = sys.argv[1:]
    if not so or "cena" in so: foto("casa-forte", cena(), W, H, 1, False, 80)
    for n in ("bancada", "cofre", "sino", "automato", "balanca", "mesa"):
        if not so or n in so: foto(f"cf-{n}", nicho(n), 760, 620, 1, False, 80)
