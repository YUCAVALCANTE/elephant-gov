"""Arte do Elephant.gov: encadernação em couro com marchetaria (peças de couro coladas sobre o couro verde)
e douração a ferro quente (filetes de ouro com falhas, sulcos de ferro a seco)."""
VERDE = "#1d4436"      # couro de fundo (marroquim verde)
VERDE_E = "#12291f"    # verde profundo (sombras, sulcos)
OCRE = "#b07a36"       # couro ocre
CREME = "#e9d9b0"      # pergaminho
TAUPE = "#8c8574"      # couro cinza-taupe (o elefante)
SANGUE = "#8a2f26"     # vermelho sangue-de-boi (pequenos detalhes)
OURO = "#d9ae52"

def defs(k):
    return f'''<defs>
<linearGradient id="{k}-og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d98a"/><stop offset=".45" stop-color="#d4a446"/><stop offset=".7" stop-color="#b8862e"/><stop offset="1" stop-color="#e9c66c"/></linearGradient>
<filter id="{k}-grao" x="-3%" y="-3%" width="106%" height="108%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2" result="t"/>
 <feDiffuseLighting in="t" surfaceScale="1.4" diffuseConstant="1.05" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
 <feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="2" seed="9" result="mo"/>
 <feColorMatrix in="mo" type="matrix" values=".5 0 0 0 .62  .5 0 0 0 .62  .5 0 0 0 .62  0 0 0 0 1" result="mo2"/>
 <feComposite in="l" in2="mo2" operator="arithmetic" k1="1.25" result="lm"/>
 <feComposite in="lm" in2="SourceGraphic" operator="arithmetic" k1="1.05" result="cor"/>
 <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="b"/>
 <feSpecularLighting in="b" surfaceScale="2.5" specularConstant=".35" specularExponent="12" lighting-color="#fff4dc" result="sp"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting>
 <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
 <feComposite in="cor" in2="sp2" operator="arithmetic" k2="1" k3=".55" result="vol"/>
 <feDropShadow in="vol" dx=".6" dy="1.2" stdDeviation=".7" flood-color="#06100c" flood-opacity=".55"/>
</filter>
<filter id="{k}-ouro" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="b"/>
 <feSpecularLighting in="b" surfaceScale="3" specularConstant="1" specularExponent="20" lighting-color="#fff7d6" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
 <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
 <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".75" result="lit"/>
 <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 11.4" result="m"/>
 <feComposite in="lit" in2="m" operator="in"/>
</filter>
<filter id="{k}-cego" x="-5%" y="-5%" width="110%" height="110%"><feOffset dx="0" dy="1.6" in="SourceAlpha" result="o"/><feFlood flood-color="#fff3d6" flood-opacity=".22"/><feComposite in2="o" operator="in" result="luz"/><feMerge><feMergeNode in="luz"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="{k}-madeira" x="-3%" y="-3%" width="106%" height="108%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".004 .16" numOctaves="3" seed="5" result="t"/>
 <feColorMatrix in="t" type="matrix" values=".7 0 0 0 .52  .7 0 0 0 .52  .7 0 0 0 .52  0 0 0 0 1" result="t2"/>
 <feComposite in="t2" in2="SourceGraphic" operator="arithmetic" k1="1.15" result="cor"/>
 <feDropShadow in="cor" dx="2" dy="4" stdDeviation="2" flood-color="#06100c" flood-opacity=".7"/>
</filter>
<filter id="{k}-papel" x="-3%" y="-3%" width="106%" height="108%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="11" result="f"/>
 <feColorMatrix in="f" type="matrix" values=".25 0 0 0 .86  .25 0 0 0 .86  .25 0 0 0 .86  0 0 0 0 1" result="f2"/>
 <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="13" result="fx"/>
 <feColorMatrix in="fx" type="matrix" values="0 0 0 0 .72  0 0 0 0 .55  0 0 0 0 .36  -30 0 0 0 7.2" result="manchas"/>
 <feComposite in="f2" in2="SourceGraphic" operator="arithmetic" k1="1.08" result="p"/>
 <feComposite in="manchas" in2="SourceAlpha" operator="in" result="m2"/>
 <feBlend in="m2" in2="p" mode="multiply" result="pm"/>
 <feComposite in="pm" in2="SourceAlpha" operator="in" result="pm2"/>
 <feDropShadow in="pm2" dx="1.5" dy="3" stdDeviation="1.5" flood-color="#06100c" flood-opacity=".6"/>
</filter>
</defs>'''

def fundo(k, w, h, cor=VERDE):
    """Couro de fundo: grão, manchas e cantos gastos."""
    return (f'<g filter="url(#{k}-grao)"><rect width="{w}" height="{h}" fill="{cor}"/></g>'
            f'<radialGradient id="{k}-gasto" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>'
            f'<rect width="{w}" height="{h}" fill="url(#{k}-gasto)"/>')

def peca(k, d, cor, extra="", fio=1.6):
    """Uma peça de couro rebaixada e colada (marchetaria), sempre contornada por um filete de ouro."""
    s = f'<g filter="url(#{k}-grao)"><path d="{d}" fill="{cor}"/>{extra}</g>'
    if d and cor != "none":
        s += f'<path d="{d}" fill="none" stroke="#fff1d6" stroke-opacity=".16" stroke-width="2.4" stroke-linejoin="round"/>'
    if fio:
        s += ouro(k, f'<path d="{d}" stroke="OURO" stroke-width="{fio}" fill="none" stroke-linejoin="round"/>')
    return s

def ouro(k, inner):
    """Douração: o sulco do ferro aparece onde o ouro falhou."""
    return f'<g filter="url(#{k}-ouro)">{inner.replace("OURO", f"url(#{k}-og)")}</g>'

def cego(k, inner):
    """Ferro a seco: sulco escuro com a borda de baixo pegando luz."""
    return f'<g filter="url(#{k}-cego)">{inner}</g>'

def madeira(k, inner):
    return f'<g filter="url(#{k}-madeira)">{inner}</g>'

def papel(k, inner):
    return f'<g filter="url(#{k}-papel)">{inner}</g>'
