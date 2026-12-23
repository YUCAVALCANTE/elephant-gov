"""Retratos de frente para os medalhões das falas (quadro 200 x 200, centro em 100,100).
Os bichos do jogo são desenhados de perfil; num medalhão de 48 px o perfil vira uma mancha.
De frente, cada um se reconhece pelo traço mais forte da espécie:
Elephant, as orelhas em leque, as presas e a tromba; Dra. Celeste, o focinho largo, as narinas,
as orelhinhas no alto e os óculos dourados. O Rafa continua de perfil, mais de perto: ave de frente
esconde o bico, e o bico curvo com a pele vermelha é o que identifica o calau."""
from couro import *

def _g(d, w=2.2, op=.7, cor=VERDE_E):
    return f'<path d="{d}" stroke="{cor}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>'

def _espelho(d):
    """Espelha um caminho absoluto (M/C/L/Q com números) em torno de x = 100."""
    out, num, xs = [], [], True
    import re
    toks = re.findall(r"[MLCQZ]|-?\d+(?:\.\d+)?", d)
    par = 0
    for t in toks:
        if t.isalpha():
            out.append(t); par = 0
        else:
            v = float(t)
            out.append(f"{(200 - v) if par % 2 == 0 else v:g}"); par += 1
    return " ".join(out)

def elephant_frente(k="fe"):
    ORELHA = ("M72 52 C56 34 28 30 14 44 C2 58 4 84 10 106 C14 124 26 136 34 152 C40 164 50 168 56 158 "
              "C60 146 64 134 72 126Z")
    CABECA = ("M100 30 C126 30 144 46 146 72 C148 92 140 110 128 122 C122 132 120 142 118 156 "
              "C116 172 116 188 120 200 L80 200 C84 188 84 172 82 156 C80 142 78 132 72 122 "
              "C60 110 52 92 54 72 C56 46 74 30 100 30Z")
    PRESA = "M84 128 C80 140 72 152 60 160 C70 158 82 150 90 138Z"
    s = defs(k)
    for d in (ORELHA, _espelho(ORELHA)):
        s += peca(k, d, "#aea48e", fio=0) + cego(k, f'<path d="{d}" stroke="#3b3629" stroke-width="2.4" fill="none" opacity=".8"/>')
    s += cego(k, _g("M66 70 C46 62 28 62 16 70 M64 96 C46 92 30 96 18 104 M66 118 C54 122 44 132 36 146", 1.8, .45)
              + _g(_espelho("M66 70 C46 62 28 62 16 70 M64 96 C46 92 30 96 18 104 M66 118 C54 122 44 132 36 146"), 1.8, .45))
    s += peca(k, CABECA, TAUPE, fio=0) + cego(k, f'<path d="{CABECA}" stroke="#3b3629" stroke-width="2" fill="none" opacity=".6"/>')
    s += peca(k, PRESA, CREME, fio=0) + peca(k, _espelho(PRESA), CREME, fio=0)
    aneis = "".join(_g(f"M{90 - i*.4:g} {y} Q100 {y + 4} {110 + i*.4:g} {y}", 1.8, .6) for i, y in enumerate(range(138, 198, 9)))
    s += cego(k, aneis + _g("M78 58 C88 52 112 52 122 58", 1.8, .4) + _g("M70 86 q8 -6 16 -2 M130 86 q-8 -6 -16 -2", 1.8, .55))
    s += '<ellipse cx="78" cy="94" rx="5" ry="4.4" fill="#140d08"/><circle cx="76.6" cy="92.6" r="1.5" fill="#f3e3b8"/>'
    s += '<ellipse cx="122" cy="94" rx="5" ry="4.4" fill="#140d08"/><circle cx="120.6" cy="92.6" r="1.5" fill="#f3e3b8"/>'
    return s

def celeste_frente(k="fc"):
    CABECA = ("M100 34 C128 34 146 46 150 66 C152 78 152 88 160 98 C176 116 180 146 170 168 "
              "C160 190 132 198 100 198 C68 198 40 190 30 168 C20 146 24 116 40 98 C48 88 48 78 50 66 C54 46 72 34 100 34Z")
    FOCINHO = ("M100 96 C130 96 158 104 166 126 C172 146 164 170 146 180 C130 188 114 190 100 190 "
               "C86 190 70 188 54 180 C36 170 28 146 34 126 C42 104 70 96 100 96Z")
    s = defs(k)
    for cx in (58, 142):
        s += peca(k, f"M{cx - 12} 40 C{cx - 14} 24 {cx + 14} 24 {cx + 12} 40 C{cx + 6} 48 {cx - 6} 48 {cx - 12} 40Z", "#5d5752", fio=0)
        s += f'<ellipse cx="{cx}" cy="36" rx="5" ry="6" fill="#8f7570" opacity=".8"/>'
    s += peca(k, CABECA, "#6e6762", fio=0) + cego(k, f'<path d="{CABECA}" stroke="#2e2726" stroke-width="2" fill="none" opacity=".6"/>')
    s += peca(k, FOCINHO, "#7a726c", fio=0)
    s += peca(k, "M40 160 C60 176 80 182 100 182 C120 182 140 176 160 160 C150 178 128 188 100 188 C72 188 50 178 40 160Z", "#a38580", fio=0)
    s += cego(k, _g("M48 166 C70 178 130 178 152 166", 2.4, .8, "#2e2726") + _g("M74 92 C84 88 116 88 126 92", 2, .5, "#2e2726")
              + _g("M44 140 q6 -4 12 0 M144 140 q6 -4 12 0", 1.6, .45, "#2e2726"))
    for cx in (72, 128):
        s += peca(k, f"M{cx - 15} 74 C{cx - 14} 58 {cx + 14} 58 {cx + 15} 74Z", "#6e6762", fio=0)
        s += f'<ellipse cx="{cx}" cy="70" rx="6" ry="5.4" fill="#a7837a"/><circle cx="{cx + (1 if cx < 100 else -1)}" cy="70.5" r="3.2" fill="#140d08"/><circle cx="{cx}" cy="69" r="1.1" fill="#f3e3b8"/>'
    s += '<ellipse cx="80" cy="118" rx="7" ry="4.6" fill="#1d1515" transform="rotate(-14 80 118)"/><ellipse cx="120" cy="118" rx="7" ry="4.6" fill="#1d1515" transform="rotate(14 120 118)"/>'
    s += ouro(k, '<circle cx="72" cy="70" r="14" fill="none" stroke="OURO" stroke-width="3.4"/><circle cx="128" cy="70" r="14" fill="none" stroke="OURO" stroke-width="3.4"/>'
                 '<path d="M86 68 Q100 60 114 68" stroke="OURO" stroke-width="3" fill="none" stroke-linecap="round"/>'
                 '<path d="M58 68 L48 62 M142 68 L152 62" stroke="OURO" stroke-width="2.6" stroke-linecap="round"/>')
    return s
