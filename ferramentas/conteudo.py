"""Elephant.gov: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json."""

def L(pt, en):
    return {"pt": pt, "en": en}

# ---------- contextos ----------
def recibos(*itens):
    return {"tipo": "recibos", "itens": [{"rot": r, "val": v} for r, v in itens]}
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = L(...) ou (L(...), True) para destacar"""
    cols = [[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas]
    return {"tipo": "fluxo", "colunas": cols, **({"legenda": legenda} if legenda else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def raci(enunciado, papeis, atividades, explica, pistas, contexto=None, apoio=None):
    """atividades = [(texto, 'RA-C')]: uma letra por papel, '-' = sem papel; exatamente um A por linha"""
    for t, r in atividades:
        assert len(r) == len(papeis) and r.count("A") == 1, (enunciado, r)
    return _base("raci", enunciado, explica, pistas, contexto, apoio=apoio, papeis=papeis, atividades=[{"texto": t, "resp": r} for t, r in atividades])

def regras(enunciado, colunas, linhas, lista, ruins, explica, pistas, legenda=None, apoio=None):
    """lista = [(id, texto, [linhas que a regra barra])]; ruins = linhas com problema. Precisa existir um conjunto de
    regras que barre exatamente as ruins (o gerador confere)."""
    from itertools import combinations
    alvo = set(ruins)
    ok = any(set().union(*[set(r[2]) for r in comb]) == alvo for n in range(1, len(lista) + 1) for comb in combinations(lista, n))
    assert ok, f"nenhuma combinação de regras resolve: {enunciado}"
    return _base("regras", enunciado, explica, pistas, None, apoio=apoio, colunas=colunas, linhas=linhas, legenda=legenda,
                 regras=[{"id": i, "texto": t, "pega": p} for i, t, p in lista], ruins=ruins)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False):
    assert quem in ("elephant", "rafa", "celeste")
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    return d

# ---------- mundos e atos ----------
ATOS = [
    {"nome": L("Descobrir", "Discover")},
    {"nome": L("Fundamentar", "Lay foundations")},
    {"nome": L("Investigar", "Investigate")},
    {"nome": L("Entregar", "Deliver")},
]
MUNDOS = [
    (1, "Trust", "balanca", L("Confiança nos dados", "Trust in data")),
    (2, "Inventory", "lista", L("Inventário e catálogo", "Inventory and catalogue")),
    (3, "Metadata", "etiqueta", L("Metadados e glossário", "Metadata and glossary")),
    (4, "Ownership", "cracha", L("Dono, guardião e RACI", "Owner, steward and RACI")),
    (5, "Quality", "alvo", L("Dimensões e regras de qualidade", "Quality dimensions and rules")),
    (6, "Master", "coroa", L("Dados mestres e referência", "Master and reference data")),
    (7, "Lineage", "cascata", L("Origem e transformação", "Origin and transformation")),
    (8, "Privacy", "cadeado", L("Privacidade e bases legais", "Privacy and legal bases")),
    (9, "Access", "chave", L("Classificação e acesso", "Classification and access")),
    (10, "AI", "engrenagem", L("Modelos de IA e risco", "AI models and risk")),
    (11, "Controls", "escudo", L("Controles, auditoria e indicadores", "Controls, audit and indicators")),
    (12, "Council", "colunas", L("Comitê e plano de governança", "Council and governance plan")),
]
