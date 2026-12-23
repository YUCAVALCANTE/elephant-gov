import random
from couro import *
from elefante import elefante
from ajudantes import calau, hipopotamo

def moldura(k, W, H, m=30):
    o = f'<rect x="{m}" y="{m}" width="{W-2*m}" height="{H-2*m}" fill="none" stroke="OURO" stroke-width="4"/>'
    o += f'<rect x="{m+10}" y="{m+10}" width="{W-2*m-20}" height="{H-2*m-20}" fill="none" stroke="OURO" stroke-width="1.6"/>'
    return ouro(k, o)

def estante(k, x0, x1, y0, y1, prat=3, seed=3):
    """Estante de madeira cheia de caixas de arquivo e livros com lombada de couro e rótulo dourado."""
    r = random.Random(seed)
    s = peca(k, f"M{x0} {y0} H{x1} V{y1} H{x0}Z", "#4a3020", fio=2.4)
    hp = (y1 - y0) / prat
    livros, ouros, rot = "", "", ""
    cores = ["#2a5a47", "#7a5a2a", "#6e3328", "#4a453c", "#8a6a3a", "#244034", "#5b2a24"]
    for p in range(prat):
        yb = y0 + (p + 1) * hp - 10
        x = x0 + 14
        while x < x1 - 40:
            w = r.choice([26, 30, 34, 46, 58])
            h = r.uniform(.62, .86) * (hp - 18)
            c = r.choice(cores)
            livros += f'<path d="M{x:.0f} {yb:.0f} V{yb-h:.0f} H{x+w-3:.0f} V{yb:.0f}Z" fill="{c}"/>'
            if w > 40:   # caixa de arquivo com etiqueta de papel
                rot += f'<rect x="{x+8:.0f}" y="{yb-h+14:.0f}" width="{w-19:.0f}" height="18" fill="{CREME}"/>'
            else:
                ouros += f'<path d="M{x+4:.0f} {yb-h+10:.0f} H{x+w-7:.0f} M{x+4:.0f} {yb-14:.0f} H{x+w-7:.0f}" stroke="OURO" stroke-width="1.6"/>'
            x += w
        livros += f'<path d="M{x0} {yb} H{x1} V{yb+10} H{x0}Z" fill="#3e2712"/>'
    return s + peca(k, "", "none", livros, fio=0) + papel(k, rot) + ouro(k, ouros)

def mapa_parede(k, x, y, w, h):
    """Mapa do Arquivo preso na parede: duas fontes (Vendas, Financeiro) correm até a métrica oficial."""
    s = papel(k, f'<path d="M{x} {y+4} L{x+w-6} {y} L{x+w} {y+h-6} L{x+4} {y+h}Z" fill="{CREME}"/>')
    g = f'<path d="M{x+98} {y+70} C{x+150} {y+70} {x+170} {y+120} {x+w/2+10} {y+h/2+10} M{x+98} {y+h-66} C{x+150} {y+h-66} {x+170} {y+h-100} {x+w/2+10} {y+h/2+10} M{x+w/2+10} {y+h/2+10} H{x+w-80}" stroke="#7a5520" stroke-width="3" fill="none" stroke-dasharray="7 6"/>'
    for (cx, cy, c) in [(x + 74, y + 70, "#2a5a47"), (x + 74, y + h - 66, "#2a5a47"), (x + w - 70, y + h / 2 + 10, SANGUE)]:
        g += f'<rect x="{cx-24}" y="{cy-18}" width="48" height="36" fill="{c}" stroke="#2b2116" stroke-width="2"/>'
    g += f'<circle cx="{x+w/2+10}" cy="{y+h/2+10}" r="11" fill="none" stroke="#2b2116" stroke-width="3"/>'
    t = "".join(f'<text x="{tx}" y="{ty}" font-family="Libre Caslon Text, Georgia, serif" font-size="15" fill="#2b2116" text-anchor="middle">{tt}</text>'
                for tx, ty, tt in [(x + 74, y + 112, "Vendas"), (x + 90, y + h - 18, "Financeiro"), (x + w - 70, y + h / 2 + 52, "Oficial"), (x + w / 2 + 10, y + h / 2 + 44, "regra")])
    pinos = "".join(f'<circle cx="{px}" cy="{py}" r="6" fill="OURO"/>' for px, py in [(x + 14, y + 14), (x + w - 14, y + 12), (x + 16, y + h - 14), (x + w - 14, y + h - 16)])
    return s + g + t + ouro(k, pinos)

def fichario(k, x, y, w, h):
    """Fichário de madeira; uma gaveta aberta com fichas, e a etiqueta de responsável pendurada."""
    s = peca(k, f"M{x} {y} H{x+w} V{y+h} H{x}Z", "#7a4f26", fio=2) + peca(k, f"M{x-12} {y-18} H{x+w+12} V{y} H{x-12}Z", "#5a3818", fio=2)
    cols, rows = 3, 5
    gw, gh = (w - 24) / cols, (h - 30) / rows
    g, o, et = "", "", ""
    aberta = (0, 3)
    for i in range(cols):
        for j in range(rows):
            gx, gy = x + 12 + i * gw, y + 14 + j * gh
            if (i, j) == aberta:
                g += f'<rect x="{gx+3:.0f}" y="{gy+3:.0f}" width="{gw-6:.0f}" height="{gh-6:.0f}" fill="#1c120a"/>'
                continue
            g += f'<rect x="{gx+4:.0f}" y="{gy+4:.0f}" width="{gw-8:.0f}" height="{gh-8:.0f}" fill="none" stroke="#3e2410" stroke-width="3"/>'
            et += f'<rect x="{gx+gw/2-18:.0f}" y="{gy+12:.0f}" width="36" height="16" fill="{CREME}"/>'
            o += f'<path d="M{gx+gw/2-12:.0f} {gy+gh-18:.0f} h24" stroke="OURO" stroke-width="4" stroke-linecap="round"/>'
    s += cego(k, g) + papel(k, et) + ouro(k, o)
    tx, ty = x + 12 + 2 * gw, y + 14 + 1 * gh
    s += peca(k, f"M{tx+4:.0f} {ty+gh/2-9:.0f} H{tx+gw-4:.0f} V{ty+gh/2+9:.0f} H{tx+4:.0f}Z", SANGUE, fio=1.4)
    s += ouro(k, f'<rect x="{tx+gw/2-11:.0f}" y="{ty+gh/2-14:.0f}" width="22" height="28" rx="3" fill="OURO"/>') + f'<path d="M{tx+gw/2:.0f} {ty+gh/2-6:.0f} a4 4 0 1 1 .1 0 l3 12 h-6Z" fill="#2b1d10"/>'
    # gaveta puxada para fora (para a esquerda, na direção da tromba)
    gx, gy = x + 12, y + 14 + 3 * gh
    s += peca(k, f"M{gx-70} {gy+6} H{gx+gw-6} V{gy+gh-4} H{gx-70}Z", "#8e5f2c", fio=2)
    s += ouro(k, f'<path d="M{gx-52} {gy+gh/2+6} h24" stroke="OURO" stroke-width="4" stroke-linecap="round"/>')
    s += f'<path d="M{gx-40} {gy+gh/2+10} C{gx-42} {gy+gh/2+26} {gx-50} {gy+gh/2+34} {gx-54} {gy+gh/2+40}" stroke="#d9c79a" stroke-width="1.6" fill="none"/>'
    s += f'<g transform="translate({gx-54} {gy+gh/2+40}) rotate(12)">' + peca(k, "M-22 0 L-12 -10 H26 V10 H-12Z", SANGUE, fio=1.2) + f'<text x="4" y="4" font-family="Libre Caslon Text, Georgia, serif" font-size="11" fill="#f1dfae" text-anchor="middle">dono</text></g>'
    return s

def cena(k="cn", W=1440, H=860, vivo=False):
    """vivo=True deixa o lugar da Elephant vazio: o jogo põe a Elephant em camadas animadas por cima."""
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Capa de couro verde com douração: no Arquivo Atlas, a elefanta Elephant puxa uma ficha do fichário com a tromba; na parede, um mapa mostra Vendas e Financeiro correndo até o número oficial; o calau observa do alto do fichário, a hipopótama confere o livro-razão e um cartão de modelo de IA está preso à parede">'
    s += defs(k) + fundo(k, W, H)
    s += estante(k, 60, 560, 70, 560)
    s += mapa_parede(k, 610, 96, 400, 280)
    s += estante(k, 1060, W - 60, 70, 380, prat=2, seed=8)
    # piso de tábuas: vai de uma borda à outra
    s += peca(k, f"M40 {H-120} H{W-40} V{H-40} H40Z", "#4a3020", fio=0)
    s += cego(k, "".join(f'<path d="M{x} {H-112} v64" stroke="#24160a" stroke-width="2.4"/>' for x in range(130, W - 40, 210)) + f'<path d="M40 {H-80} H{W-40}" stroke="#24160a" stroke-width="2"/>')
    s += ouro(k, f'<path d="M40 {H-118} H{W-40}" stroke="OURO" stroke-width="2.4"/>' + "".join(f'<circle cx="{x}" cy="{H-104}" r="2" fill="OURO"/>' for x in range(70, W - 40, 30)))
    s += fichario(k, 1010, 420, 330, 320)
    s += f'<g transform="translate(164 {H-122}) scale(.5)">{hipopotamo(k + "h")}</g>'
    # livro-razão aberto sobre a mesinha da auditora: colunas pautadas e o selo de conferido
    lx, ly = 414, H - 122
    s += peca(k, f"M{lx-10} {ly} L{lx-2} {ly-86} H{lx+26} L{lx+34} {ly}Z", "#5a3818", fio=0)
    s += peca(k, f"M{lx-58} {ly-84} H{lx+82} V{ly-96} H{lx-58}Z", "#3e2712", fio=0)
    s += peca(k, f"M{lx-62} {ly-96} L{lx+12} {ly-104} L{lx+86} {ly-96} L{lx+84} {ly-150} L{lx+12} {ly-158} L{lx-60} {ly-150}Z", SANGUE, fio=0)
    s += papel(k, f'<path d="M{lx-54} {ly-100} L{lx+10} {ly-106} L{lx+10} {ly-158} L{lx-52} {ly-150}Z M{lx+14} {ly-106} L{lx+78} {ly-100} L{lx+76} {ly-150} L{lx+14} {ly-158}Z" fill="{CREME}"/>')
    linhas = "".join(f'<path d="M{lx-48} {ly-142+i*9} L{lx+4} {ly-148+i*9} M{lx+20} {ly-148+i*9} L{lx+70} {ly-142+i*9}" stroke="#9a8a66" stroke-width="1.4"/>' for i in range(5))
    linhas += f'<path d="M{lx-26} {ly-150} V{ly-104} M{lx+46} {ly-150} V{ly-104}" stroke="#a0582f" stroke-width="1.2" opacity=".8"/>'
    s += linhas + ouro(k, f'<circle cx="{lx+60}" cy="{ly-112}" r="7" fill="OURO"/>')
    # cartão do modelo de IA preso na parede: quem é o dono, de onde vêm os dados, o que foi testado
    cx, cy = 578, 392
    s += f'<g transform="rotate(-3 {cx} {cy})">' + papel(k, f'<path d="M{cx} {cy} H{cx+150} V{cy+92} H{cx}Z" fill="{CREME}"/>')
    s += f'<text x="{cx+12}" y="{cy+22}" font-family="Libre Caslon Text, Georgia, serif" font-size="14" font-weight="700" fill="#2b2116">Modelo de IA</text>'
    for i, (t, ok) in enumerate([("dono", True), ("dados", True), ("viés", False)]):
        y = cy + 44 + i * 18
        s += f'<text x="{cx+34}" y="{y}" font-family="Libre Caslon Text, Georgia, serif" font-size="13" fill="#2b2116">{t}</text>'
        s += (f'<path d="M{cx+14} {y-5} l4 4 l8 -9" stroke="#2a5a47" stroke-width="2.6" fill="none" stroke-linecap="round"/>' if ok
              else f'<circle cx="{cx+21}" cy="{y-5}" r="5.5" fill="none" stroke="{SANGUE}" stroke-width="2.2"/>')
    s += ouro(k, f'<circle cx="{cx+75}" cy="{cy+8}" r="5" fill="OURO"/>') + '</g>'
    EX = 734
    if not vivo:
        s += f'<g transform="translate({EX} {H-122})">{elefante(k + "e")}</g>'
    # ficha presa entre os dedos da tromba (ponta em x+300, y-112)
    s += f'<g transform="translate({EX+306} {H-122-120}) rotate(18)">' + papel(k, f'<path d="M-6 -30 H34 V18 H-6Z M2 -30 V-38 H16 V-30Z" fill="{CREME}"/>') + cego(k, f'<path d="M2 -18 H26 M2 -8 H28 M2 2 H18" stroke="#8a7a5a" stroke-width="2.4"/>') + ouro(k, '<circle cx="24" cy="8" r="6" fill="none" stroke="OURO" stroke-width="2.4"/><path d="M21 8 l2 3 l4 -6" stroke="OURO" stroke-width="2" fill="none"/>') + '</g>'
    s += f'<g transform="translate(1120 402) scale(.62)">{calau(k + "c", ficha=True)}</g>'
    s += moldura(k, W, H)
    return s + '</svg>'

def amostra():
    W = 1440
    trio = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 420" width="{W}" height="420">' + defs("tr") + fundo("tr", W, 420, "#173a2d")
            + f'<g transform="translate(290 330) scale(.9)">{elefante("t1")}</g>'
            + f'<g transform="translate(770 330) scale(1.05)">{calau("t2")}</g>'
            + f'<g transform="translate(1120 330) scale(.82)">{hipopotamo("t3")}</g>'
            + "".join(f'<text x="{x}" y="395" text-anchor="middle" font-family="Libre Caslon Text, Georgia, serif" font-size="24" fill="#e9c66c">{t}</text>'
                      for x, t in [(290, "Mascote · elefanta-da-savana"), (740, "Aprendiz · calau-gigante-do-sul"), (1150, "Mentora · hipopótamo-comum")])
            + '</svg>')
    return f'<html><body style="margin:0;background:#0c1a14">{cena()}{trio}</body></html>'

if __name__ == "__main__":
    open("amostra.html", "w").write(amostra())
