from couro import *

def _g(d, w=2.4, cor=VERDE_E, op=1):
    return f'<path d="{d}" stroke="{cor}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>'

def calau(k="ca", ficha=False):
    """Calau-gigante-do-sul (Bucorvus leadbeateri), de perfil para a direita: ave de chão robusta, plumagem preta,
    pescoço grosso, pernas pretas fortes, bico longo e curvo com o casquete baixo colado à base,
    pele nua vermelha contínua do olho até o papo inflado na garganta."""
    s = defs(k) + '<g class="m-corpo">'
    perna = lambda x0, x1, cor: (f'<path d="M{x0} -96 L{x1} -6" stroke="{cor}" stroke-width="16" stroke-linecap="round"/>'
                                 f'<path d="M{x1} -6 L{x1+28} -1 M{x1} -6 L{x1+20} 4 M{x1} -6 L{x1-16} 0" stroke="{cor}" stroke-width="7" stroke-linecap="round"/>')
    s += peca(k, "", "none", perna(18, 24, "#161412"), fio=0)
    s += peca(k, "M-70 -116 C-100 -114 -128 -102 -146 -86 C-148 -78 -140 -74 -132 -78 C-110 -86 -90 -92 -66 -94Z", "#1b1917", fio=0)
    CORPO = ("M-80 -100 C-78 -154 -40 -194 10 -198 C30 -200 42 -210 48 -226 C52 -244 68 -258 90 -258 "
             "C106 -258 116 -250 118 -238 L118 -216 C110 -208 100 -204 92 -202 C88 -184 80 -164 70 -144 "
             "C56 -108 30 -86 0 -82 C-30 -78 -60 -82 -80 -100Z")
    s += peca(k, CORPO, "#24211e", fio=0)
    s += peca(k, "", "none", perna(-4, -8, "#1f1c19"), fio=0)
    ASA = "M-50 -180 C-10 -186 24 -168 30 -140 C34 -114 18 -98 -6 -94 C-30 -90 -56 -94 -76 -104 C-72 -134 -66 -164 -50 -180Z"
    s += peca(k, ASA, "#302c28", fio=0)
    s += cego(k, _g("M-40 -150 C-20 -146 0 -140 16 -132 M-52 -132 C-30 -128 -8 -122 10 -116 M-62 -114 L-24 -106 M-24 -106 L-34 -96 M-44 -110 L-54 -100 M-4 -102 L-14 -94", 1.8, "#0a0908", .85)
              + _g("M-72 -108 C-96 -100 -118 -92 -136 -82", 1.6, "#4c443a", .8))
    BICO = ("M112 -244 C118 -258 140 -262 156 -250 C176 -240 186 -216 198 -186 C200 -180 196 -178 192 -182 "
            "C172 -208 148 -218 118 -216Z")
    s += peca(k, BICO, "#26221f", fio=0)
    s += peca(k, "M110 -244 C116 -264 142 -268 160 -252 C150 -248 132 -246 116 -242Z", "#57504a", fio=0)
    s += cego(k, _g("M112 -246 C124 -258 142 -260 156 -251", 1.6, "#0a0908", .9))
    s += cego(k, _g("M30 -196 C40 -222 58 -246 84 -254 C96 -258 106 -256 112 -250", 2.2, "#6a6056", .8))  # brilho das penas na coroa: separa a cabeça preta do fundo  # casquete marcado: é o que identifica o calau
    s += cego(k, _g("M114 -244 C128 -244 144 -242 156 -250 M120 -230 C146 -228 172 -214 192 -188", 1.6, "#15120f", .85))
    PELE = ("M84 -248 C94 -256 110 -252 116 -240 L118 -216 C124 -208 126 -196 124 -186 C122 -168 112 -158 98 -158 "
            "C84 -158 76 -168 76 -182 C76 -194 82 -204 90 -208 C84 -214 80 -224 80 -234 C80 -240 81 -245 84 -248Z")
    s += peca(k, PELE, SANGUE, fio=0)
    s += cego(k, _g("M84 -186 C94 -180 106 -180 116 -188", 1.6, "#4a1712", .6))
    s += '<g class="m-olho"><circle cx="100" cy="-236" r="4.6" fill="#d9c79a"/><circle cx="100.6" cy="-236" r="2.6" fill="#140d08"/></g>'
    if ficha:
        s += f'<g transform="translate(192 -182) rotate(24)">' + papel(k, f'<path d="M-4 -6 H40 V30 H-4Z" fill="{CREME}"/>') + '</g>'
    return s + '</g>'

def hipopotamo(k="hp"):
    """Hipopótamo-comum (Hippopotamus amphibius), de perfil para a direita: corpo de barril pesado com a barriga
    caída, pernas curtas e grossas, cauda curta e achatada, cabeça enorme com focinho largo e bulboso, boca comprida
    até abaixo do olho, olhos, orelhas e narinas no alto, na mesma linha; pele cinza-ardósia, rosada nas dobras."""
    s = defs(k) + '<g class="m-corpo">'
    LONGE = ("M-150 -90 C-146 -62 -144 -34 -146 -10 C-146 2 -138 8 -126 8 L-96 8 C-84 8 -80 2 -82 -10 C-84 -38 -86 -64 -86 -90Z "
             "M126 -92 C126 -62 128 -34 130 -10 C130 2 138 8 150 8 L176 8 C188 8 190 2 188 -10 C186 -38 186 -64 182 -94Z")
    s += peca(k, LONGE, "#4f4a46", fio=0)
    s += peca(k, "M-186 -150 C-200 -146 -210 -136 -212 -124 C-206 -126 -198 -132 -190 -136Z", "#5d5752", fio=0)
    CORPO = ("M-190 -126 C-198 -176 -160 -210 -100 -216 C-40 -222 40 -218 100 -204 C120 -214 150 -224 176 -222 "
             "C184 -248 216 -252 224 -226 C240 -218 262 -220 280 -222 C290 -240 316 -240 322 -216 "
             "C346 -206 360 -180 360 -144 C360 -104 346 -78 316 -72 C282 -66 242 -72 212 -88 C190 -84 170 -82 154 -82 "
             "C152 -62 156 -34 160 -10 C162 2 154 8 142 8 L108 8 C96 8 92 2 94 -10 C98 -34 100 -54 100 -66 "
             "C40 -48 -40 -48 -110 -66 C-110 -46 -108 -28 -104 -10 C-102 2 -110 8 -122 8 L-160 8 C-172 8 -176 2 -174 -10 "
             "C-170 -40 -178 -84 -190 -126Z")
    s += peca(k, CORPO, "#6e6762", fio=0) + cego(k, f'<path d="{CORPO}" stroke="#2e2726" stroke-width="2" fill="none" opacity=".6"/>')
    s += peca(k, "M244 -80 C266 -72 292 -70 316 -74 C338 -78 352 -90 356 -102 C326 -96 284 -96 248 -96Z", "#8f7570", fio=0)
    s += peca(k, "M164 -216 C158 -248 170 -262 182 -252 C188 -244 186 -228 180 -214Z", "#5d5752", fio=0)
    s += cego(k, _g("M358 -106 C318 -98 274 -98 230 -104", 2.6, "#2e2726", .8) + _g("M150 -212 C160 -180 162 -130 156 -92", 2.4, "#2e2726", .55)
              + _g("M-150 -176 C-126 -166 -100 -164 -78 -170 M196 -196 C206 -188 218 -186 230 -190", 2.2, "#2e2726", .55))
    s += "".join(f'<path d="M{x} 4 q6 -9 12 0" fill="#c9b8a0" stroke="#2e2726" stroke-width="1.2"/>' for x in (-168, -154, -140, 100, 114, 128))
    s += '<g class="m-olho"><ellipse cx="204" cy="-234" rx="7.5" ry="6" fill="#a7837a"/><circle cx="205.5" cy="-234" r="3.4" fill="#140d08"/><circle cx="204.5" cy="-235.4" r="1.1" fill="#f3e3b8"/></g>'
    s += '<ellipse cx="304" cy="-228" rx="5" ry="2.6" fill="#1d1515"/><ellipse cx="316" cy="-222" rx="3.6" ry="2.2" fill="#1d1515"/>'
    # óculos redondos de auditora, em douração: a lente sobre o olho e a haste até a orelha
    s += ouro(k, '<circle cx="206" cy="-233" r="14" fill="none" stroke="OURO" stroke-width="3.2"/><path d="M192 -236 L176 -240" stroke="OURO" stroke-width="2.6" stroke-linecap="round"/><path d="M220 -236 q6 -4 10 -2" stroke="OURO" stroke-width="2.4" fill="none" stroke-linecap="round"/>')
    return s + '</g>'
