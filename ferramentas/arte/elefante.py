import math
from couro import *

# Elefanta-da-savana (Loxodonta africana), perfil para a direita, pés em y=0.
CORPO = ("M-212 -196 C-216 -240 -204 -270 -176 -274 C-146 -278 -118 -258 -80 -256 C-40 -254 8 -286 56 -296 "
         "L120 -282 L128 -180 C122 -160 116 -150 112 -140 "
         "C116 -114 112 -92 104 -76 C100 -60 104 -36 108 -16 C110 -2 104 6 92 6 L52 6 C40 6 36 0 38 -12 "
         "C42 -34 48 -56 44 -78 C40 -100 40 -116 36 -124 "
         "C10 -104 -40 -98 -84 -106 C-100 -110 -110 -118 -118 -128 "
         "C-112 -102 -104 -78 -112 -56 C-118 -36 -118 -16 -116 -6 C-114 2 -120 6 -132 6 L-170 6 C-182 6 -186 0 -184 -10 "
         "C-180 -34 -186 -58 -192 -80 C-200 -110 -210 -150 -212 -196Z")
PERNA_LF = ("M2 -114 C6 -92 8 -76 4 -58 C0 -42 2 -24 4 -10 C4 2 12 6 24 6 L54 6 C64 6 68 0 66 -10 "
            "C62 -30 60 -52 64 -74 C66 -92 64 -108 60 -118Z")
PERNA_LT = ("M-120 -120 C-112 -100 -106 -80 -110 -58 C-114 -40 -114 -18 -112 -6 C-110 2 -104 6 -94 6 L-62 6 C-52 6 -48 0 -50 -10 "
            "C-54 -32 -54 -56 -58 -80 C-62 -100 -64 -110 -66 -114Z")
CABECA = ("M84 -300 C96 -340 140 -356 170 -344 C196 -334 204 -306 206 -274 "
          "C224 -230 242 -190 258 -162 C268 -144 276 -132 288 -126 C294 -130 302 -132 306 -128 "
          "C304 -124 298 -120 294 -118 C300 -116 304 -110 300 -106 C286 -102 264 -108 248 -128 "
          "C230 -152 214 -186 198 -208 C186 -214 168 -214 152 -218 C128 -226 104 -232 84 -240Z")
LABIO = "M198 -208 C194 -196 182 -186 166 -186 C154 -186 148 -194 150 -204 C164 -210 182 -212 198 -208Z"
# orelha com o contorno da África: o bojo do oeste atrás, o golfo da Guiné, a ponta do Cabo embaixo
# e o Chifre da África saltando para a frente
ORELHA = ("M150 -330 C124 -344 84 -348 58 -338 C40 -330 32 -318 22 -310 C8 -300 0 -284 4 -270 "
          "C8 -256 22 -250 38 -250 C52 -250 58 -240 60 -226 C62 -206 70 -190 78 -172 "
          "C86 -154 92 -138 98 -126 C102 -120 108 -122 110 -130 C114 -150 116 -168 124 -186 "
          "C130 -200 136 -206 142 -214 C150 -220 162 -222 166 -232 C160 -238 150 -238 146 -250 "
          "C142 -270 146 -300 150 -330Z")
# cabeça alegre: a tromba sobe em S e a ponta se abre para cima (comemora o acerto)
CABECA_ALEGRE = ("M84 -300 C96 -340 140 -356 170 -344 C196 -334 204 -306 206 -274 "
                 "C214 -250 232 -236 252 -236 C272 -236 282 -252 284 -276 C285 -294 290 -308 300 -316 "
                 "C306 -320 314 -318 314 -312 C308 -310 304 -306 306 -302 C312 -304 318 -300 314 -294 "
                 "C306 -288 302 -282 302 -270 C302 -236 284 -210 256 -206 "
                 "C236 -204 216 -206 198 -208 C186 -214 168 -214 152 -218 C128 -226 104 -232 84 -240Z")
# cabeça pensando: a tromba desce e enrola de volta até o queixo, como quem apoia a mão no rosto
CABECA_PENSA = ("M84 -300 C96 -340 140 -356 170 -344 C196 -334 204 -306 206 -274 "
                "C216 -246 230 -214 236 -186 C242 -158 236 -132 218 -124 C200 -116 182 -124 176 -140 "
                "C170 -156 170 -176 180 -188 C186 -194 194 -190 192 -182 C186 -172 186 -158 196 -152 "
                "C208 -146 218 -152 218 -166 C218 -184 210 -198 198 -208 "
                "C186 -214 168 -214 152 -218 C128 -226 104 -232 84 -240Z")
# cabeça com a ficha: a tromba vai à frente e ergue uma ficha de catálogo do Arquivo (abre cada missão)
CABECA_FICHA = ("M84 -300 C96 -340 140 -356 170 -344 C196 -334 204 -306 206 -274 "
                "C214 -244 230 -222 252 -216 C270 -212 284 -218 292 -230 C295 -236 303 -237 305 -231 "
                "C306 -224 302 -214 296 -208 C282 -194 260 -190 240 -194 C222 -198 208 -204 198 -208 "
                "C186 -214 168 -214 152 -218 C128 -226 104 -232 84 -240Z")
PRESA = "M196 -226 C212 -212 232 -204 254 -204 C244 -195 214 -194 194 -210Z"
CAUDA = "M-200 -226 C-218 -204 -226 -174 -224 -142"

def _g(d, w=2.6, op=1, cor=VERDE_E):
    return f'<path d="{d}" stroke="{cor}" stroke-width="{w}" fill="none" stroke-linecap="round" opacity="{op}"/>'

def elefante(k="el", cartao=False, parte=None, alegre=False, pose=None):
    """Elefanta-da-savana em marchetaria de couro: orelha enorme com o contorno da África (oeste, golfo, Cabo e
    Chifre), dorso em sela com cernelha alta, lábio inferior com as presas de fêmea, tromba anelada com dois 'dedos',
    quatro pernas com punho e joelho, cauda fina com tufo."""
    s = defs(k) + '<g class="m-corpo">'
    s += peca(k, PERNA_LF, "#6d6759", fio=0) + peca(k, PERNA_LT, "#6d6759", fio=0)
    s += cego(k, f'<path d="{CAUDA}" stroke="#3b2a1c" stroke-width="5" fill="none" stroke-linecap="round"/>')
    s += peca(k, "M-224 -146 C-232 -136 -232 -120 -226 -108 L-222 -100 L-218 -108 C-214 -122 -216 -136 -222 -146Z", "#3b2a1c", fio=0)
    s += peca(k, CORPO, TAUPE, fio=0) + cego(k, f'<path d="{CORPO}" stroke="#3b3629" stroke-width="2" fill="none" opacity=".6"/>')
    rugas = "".join(_g(f'M{x} {y} q-10 -3 -20 0', 2.2, .7) for x, y in [(106, -70), (104, -56), (-112, -58), (-116, -44)])
    rugas += _g("M-150 -226 C-124 -210 -96 -212 -76 -224", 2.2, .5) + _g("M-60 -122 C-40 -114 -10 -114 14 -122", 2.2, .45)
    s += cego(k, rugas)
    s += "".join(f'<path d="M{x} 3 q6 -9 12 0" fill="{CREME}" stroke="{VERDE_E}" stroke-width="1.3"/>' for x in (42, 55, 68, 81, -180, -166, -152)) + "".join(f'<path d="M{x} 3 q6 -9 12 0" fill="#cdbf98" stroke="{VERDE_E}" stroke-width="1.2"/>' for x in (10, 24, 38, -98, -84, -70))
    if alegre: pose = "alegre"
    CAB = {"alegre": CABECA_ALEGRE, "pensa": CABECA_PENSA, "ficha": CABECA_FICHA}.get(pose, CABECA)
    h = ""
    if pose == "ficha":  # a ficha fica atrás da ponta da tromba, que a segura pela borda de baixo
        h += f'<g transform="rotate(-7 290 -250)">' + papel(k, f'<path d="M268 -274 H312 V-224 H268Z" fill="{CREME}"/>') + '</g>'
        h += cego(k, '<g transform="rotate(-7 290 -250)"><path d="M274 -264 H306 M274 -256 H300 M274 -248 H304 M274 -240 H292" stroke="#6b5636" stroke-width="1.6" opacity=".8"/></g>')
        h += ouro(k, '<g transform="rotate(-7 290 -250)"><path d="M268 -274 H312" stroke="OURO" stroke-width="2.4"/></g>')
    h += peca(k, LABIO, "#7a7364", fio=0) + cego(k, f'<path d="{LABIO}" stroke="#3b3629" stroke-width="1.8" fill="none" opacity=".6"/>')  # lábio inferior, sob a tromba
    h += peca(k, CAB, TAUPE, fio=0) + cego(k, f'<path d="{CAB}" stroke="#3b3629" stroke-width="2" fill="none" opacity=".6"/>')
    dob = ""
    aneis = [(214, -252, 18, 24), (222, -232, 20, 24), (230, -212, 22, 23), (238, -194, 26, 22),
             (246, -178, 30, 21), (254, -162, 34, 19), (262, -148, 40, 17), (272, -136, 48, 15)]
    if pose == "pensa":
        aneis = aneis[:4] + [(236, -176, 6, 20), (234, -150, -20, 18), (220, -128, 80, 20), (196, -134, 120, 16), (182, -160, 170, 14)]
    if pose == "ficha":  # anéis traçados à mão, de borda a borda da tromba deitada
        aneis = []
        dob += "".join(_g(f"M{x0} {y0} Q{(x0 + x1) / 2 + 3:g} {(y0 + y1) / 2:g} {x1} {y1}", 2, .7)
                       for x0, y0, x1, y1 in [(216, -210, 218, -236), (228, -203, 231, -226), (242, -198, 243, -218), (258, -195, 258, -213), (274, -198, 273, -215)])
    if pose == "alegre":  # anéis ao longo da tromba erguida (perpendiculares à curva)
        aneis = [(226, -226, -60, 20), (248, -222, -88, 18), (270, -230, -120, 18), (286, -250, -150, 16), (292, -272, -170, 14), (296, -286, -178, 11)]
    for x, y, a, L in aneis:
        dx, dy = L * math.cos(math.radians(180 + a)), L * math.sin(math.radians(180 + a))
        dob += _g(f"M{x} {y} q{dx/2:.1f} {dy/2+3:.1f} {dx:.1f} {dy:.1f}", 2, .7)
    dob += _g("M150 -318 C164 -326 184 -322 194 -308", 2, .5) + {"alegre": _g("M308 -308 L304 -304", 1.6, .8), "pensa": _g("M182 -186 L188 -182", 1.6, .8), "ficha": _g("M302 -230 L300 -224", 1.6, .8)}.get(pose, _g("M296 -122 L288 -120", 1.6, .8))
    h += cego(k, dob)
    h += peca(k, PRESA, CREME, fio=0)
    h += cego(k, _g("M166 -298 q10 -5 20 1", 1.8, .55))
    olho = '<g class="m-olho"><ellipse cx="176" cy="-290" rx="5.5" ry="4.5" fill="#140d08"/><circle cx="174.5" cy="-291.5" r="1.5" fill="#f3e3b8"/></g>'
    # orelha de savana: grande, em leque, cobrindo o ombro (escala a partir da inserção, atrás do olho)
    orelha = '<g class="m-orelha"><g transform="translate(150 -306) scale(1.24 1.12) translate(-150 306)">' + peca(k, ORELHA, "#aea48e", fio=0) + cego(k, f'<path d="{ORELHA}" stroke="#3b3629" stroke-width="2.6" fill="none" stroke-linejoin="round" opacity=".8"/>')
    orelha += cego(k, _g("M140 -306 C112 -306 84 -312 58 -324 M134 -268 C108 -262 84 -266 60 -276 M128 -230 C110 -222 94 -218 76 -222 M120 -192 C110 -180 102 -166 98 -150", 2, .45))
    orelha += '</g></g>'
    # camadas separadas para o jogo animar (respirar, piscar, abanar a orelha, inclinar a cabeça)
    if parte == "corpo": return s + '</g>'
    if parte == "cabeca": return defs(k) + h
    if parte == "olho": return olho
    if parte == "orelha": return defs(k) + orelha
    s += f'<g class="m-cabeca">{h}{olho}{orelha}</g>'
    return s + '</g>'
