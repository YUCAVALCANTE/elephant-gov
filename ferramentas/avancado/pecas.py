"""Elephant.gov: peças do nível avançado (PT e EN lado a lado). Cada arquivo desta pasta traz missões da Casa-Forte;
ferramentas/gerar_avancado.py junta tudo em conteudo/avancado.json, sem tocar em conteudo/jogo.json."""
import sys
from datetime import date, timedelta
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from conteudo import L, termo, tabela, nota, ficha, recibos, _girar  # noqa: F401

def _ex(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert 2 <= len(pistas) <= 3, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": list(pistas)}
    if contexto: d["contexto"] = contexto
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

def codigo(titulo, texto): return {"tipo": "codigo", "titulo": titulo, "texto": texto}

# ---------- exercícios que o jogo já tinha ----------
def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    assert len(opcoes) >= 3 and sum(1 for o in opcoes if o[1]) == 1, enunciado
    return _ex("escolha", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in _girar(opcoes)])
def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _ex("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])
def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    assert all(i[1] in {c[0] for c in categorias} for i in itens), enunciado
    return _ex("classificar", enunciado, explica, pistas, contexto, apoio=apoio, categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])
def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    return _ex("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)
def raci(enunciado, papeis, atividades, explica, pistas, contexto=None, apoio=None):
    for t, r in atividades: assert len(r) == len(papeis) and r.count("A") == 1, (enunciado, r)
    return _ex("raci", enunciado, explica, pistas, contexto, apoio=apoio, papeis=papeis, atividades=[{"texto": t, "resp": "".join(x or "-" for x in r)} for t, r in atividades])

# ---------- bancadas ----------
AJUDA = L("Compare com `=`, `<>`, `<`, `>`, `<=`, `>=`; junte com `e`, `ou`, `não`; lista: `campo em (\"A\", \"B\")`; campo sem valor: `campo = vazio`. Texto e data vão entre aspas (`\"2026-03-10\"`). Comparar um campo vazio com qualquer outra coisa dá falso.",
          "Compare with `=`, `<>`, `<`, `>`, `<=`, `>=`; join with `and`, `or`, `not`; list: `field in (\"A\", \"B\")`; field without a value: `field = empty`. Text and dates go in quotes (`\"2026-03-10\"`). Comparing an empty field with anything else gives false.")
def ajuda(pt, en): return L(AJUDA["pt"] + " " + pt, AJUDA["en"] + " " + en)
def regra(enunciado, colunas, linhas, regras, explica, pistas, ocultas=(), porques=None, legenda=None, sim=None, nao=None, marca_sim=False, apoio=None, contexto=None, ajuda=AJUDA):
    """colunas = ["id"] ou [("id", L(descrição))]; regras = [(rótulo, inicial, solução, peso?)]; ocultas = [(linha, porquê)].
    A solução oficial é executada pelo mesmo motor da pessoa: qualquer regra que dê o mesmo resultado em todos os registros vale."""
    cols = [{"id": c} if isinstance(c, str) else {"id": c[0], "desc": c[1]} for c in colunas]
    for l in [*linhas, *(o[0] for o in ocultas)]: assert len(l) == len(cols), (enunciado, l)
    rs = [{"rotulo": r[0], "inicial": r[1], "solucao": r[2], **({"peso": r[3]} if len(r) > 3 else {})} for r in regras]
    return _ex("regra", enunciado, explica, pistas, contexto, apoio=apoio, ajuda=ajuda, colunas=cols, linhas=[list(l) for l in linhas], regras=rs, legenda=legenda,
               ocultas=[{"l": list(l), "porque": p} for l, p in ocultas] or None, porques={str(k): v for k, v in porques.items()} if porques else None, sim=sim, nao=nao, marcaSim=marca_sim or None)
_posicao = {2: 0, 3: 0, 4: 0}
def S(rot, ops, certa, porque=None, dica=None):
    """escolha dentro de uma folha; ops = nome de uma lista do exercício ou [(id, nome)], com a certa girando de lugar"""
    if not isinstance(ops, str):
        ops, n = list(ops), len(ops)
        k = next(i for i, o in enumerate(ops) if o[0] in ([certa] if isinstance(certa, str) else certa))
        ops.insert(_posicao[n] % n, ops.pop(k))
        _posicao[n] += 1
    return {"rot": rot, "t": "sel", **({"lista": ops} if isinstance(ops, str) else {"ops": [{"id": i, "nome": n} for i, n in ops]}), "certa": certa, **({"porque": porque} if porque else {}), **({"dica": dica} if dica else {})}
def N(rot, r, un=None, tol=0.05, erros=(), dica=None):
    return {"rot": rot, "t": "num", "r": r, "tol": tol, **({"un": un} if un else {}), "erros": [list(e) for e in erros], **({"dica": dica} if dica else {})}
def D(rot, r, erros=None, dica=None):
    return {"rot": rot, "t": "data", "r": r if isinstance(r, str) else r.isoformat(), **({"erros": {(k if isinstance(k, str) else k.isoformat()): v for k, v in erros.items()}} if erros else {}), **({"dica": dica} if dica else {})}
def F(rot, dados, *celulas): return {"rot": rot, "dados": [list(d) for d in dados], "celulas": list(celulas)}
def preencher(enunciado, linhas, explica, pistas, listas=None, contexto=None, apoio=None):
    listas = {k: [{"id": i, "nome": n} for i, n in v] for k, v in (listas or {}).items()}
    for l in linhas:
        for c in l["celulas"]:
            if c["t"] == "sel":
                ids = {o["id"] for o in (listas[c["lista"]] if "lista" in c else c["ops"])}
                certas = {c["certa"]} if isinstance(c["certa"], str) else set(c["certa"])
                assert certas <= ids and set(c.get("porque", {})) <= ids - certas, (enunciado, c)
    return _ex("preencher", enunciado, explica, pistas, contexto, apoio=apoio, listas=listas or None, linhas=linhas)
def grupos(enunciado, campos, linhas, sensivel, meta, explica, pistas, legenda, solucao, apoio=None, contexto=None):
    """campos = [(nome, [(nome do nível, op, parâmetro, perda)])]"""
    cs = [{"nome": n, "niveis": [{"nome": x, "op": op, **({"mapa": p} if op == "mapa" else {"n": p} if p else {}), "perda": perda} for x, op, p, perda in ns]} for n, ns in campos]
    return _ex("grupos", enunciado, explica, pistas, contexto, apoio=apoio, campos=cs, linhas=[list(l) for l in linhas], sensivel=sensivel, meta=meta, legenda=legenda, solucao=solucao)
def controles(enunciado, riscos, lista, orcamento, apetite, explica, pistas, solucao, obrigatorios=(), apoio=None, contexto=None):
    """riscos = [(id, nome, p, i)]; lista = [(id, nome, custo, {risco: (Δp, Δi)})]"""
    return _ex("controles", enunciado, explica, pistas, contexto, apoio=apoio, orcamento=orcamento, apetite=apetite, solucao=solucao,
               riscos=[{"id": a, "nome": n, "p": p, "i": i} for a, n, p, i in riscos],
               controles=[{"id": a, "nome": n, "custo": c, "efeito": {r: {**({"p": x[0]} if x[0] else {}), **({"i": x[1]} if x[1] else {})} for r, x in e.items()}} for a, n, c, e in lista],
               obrigatorios=[{"id": a, "porque": p} for a, p in obrigatorios] or None)
def roteiro(enunciado, itens, trimestres, capacidade, ganho, explica, pistas, solucao, apoio=None, contexto=None):
    """itens = [(id, nome, esforço, ganho, [depende de], até)]"""
    return _ex("roteiro", enunciado, explica, pistas, contexto, apoio=apoio, trimestres=trimestres, capacidade=capacidade, ganhoMinimo=ganho, solucao=solucao,
               itens=[{"id": a, "nome": n, "esforco": e, "ganho": g, **({"depende": d} if d else {}), **({"ate": t} if t else {})} for a, n, e, g, d, t in itens])
def linhagem(enunciado, colunas, solucao, porques, explica, pistas, contexto, inicial="", altura=6, apoio=None):
    return _ex("linhagem", enunciado, explica, pistas, contexto, apoio=apoio, colunas=colunas, solucao=solucao, inicial=inicial, altura=altura, porques=porques)
def lote(nome, campos, linhas, atraso, aceitar, porque): return {"nome": nome, "campos": campos, "linhas": linhas, "atraso": atraso, "aceitar": aceitar, "porque": porque}
def contrato(enunciado, lotes, ocultos, solucao, explica, pistas, inicial="", altura=8, apoio=None, contexto=None):
    return _ex("contrato", enunciado, explica, pistas, contexto, apoio=apoio, lotes=lotes, ocultos=ocultos, solucao=solucao, inicial=inicial, altura=altura)

def missao(id, mundo, estacao, titulo, quem, abertura, faz, resumo, termos, licao, ideia, exemplo, limites, trabalho, etapas, regra, revisao, fontes=(), contexto=None):
    assert id.startswith("av-") and quem in ("elephant", "rafa", "celeste") and 4 <= len(etapas) <= 6, id
    return {"id": id, "mundo": mundo, "estacao": estacao, "titulo": titulo, "quem": quem, "abertura": abertura, "faz": faz, "resumo": resumo, "termos": termos,
            "licao": licao, "ideia": ideia, "exemplo": {"caso": exemplo[0], "passos": exemplo[1]}, "limites": limites, "trabalho": trabalho,
            **({"contexto": contexto} if contexto else {}), "etapas": etapas, "regra": regra, "revisao": revisao, **({"fontes": [{"t": t, "url": u} for t, u in fontes]} if fontes else {})}

# ---------- contas de data usadas nos enunciados ----------
def dias_uteis(d, n, feriados=()):
    while n:
        d += timedelta(1)
        if d.weekday() < 5 and d not in feriados: n -= 1
    return d

LGPD = (L("LGPD, Lei 13.709/2018 (Planalto)", "LGPD, Brazilian Law 13,709/2018 (Planalto)"), "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm")
RES2 = (L("Resolução CD/ANPD 2/2022, agentes de pequeno porte e alto risco", "Resolution CD/ANPD 2/2022, small agents and high risk"), "https://www.normasbrasil.com.br/norma/resolucao-2-2022_426801.html")
CIS = (L("ANPD, como comunicar um incidente (página oficial)", "ANPD, how to report an incident (official page)"), "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis")
RES15 = (L("Resolução CD/ANPD 15/2024, comunicação de incidente", "Resolution CD/ANPD 15/2024, incident reporting"), "https://www.normasbrasil.com.br/norma/?id=458235")
SN = [("s", L("sim", "yes")), ("n", L("não", "no"))]
