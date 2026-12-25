#!/usr/bin/env python3
"""Gera conteudo/avancado.json (o nível avançado, a Casa-Forte) a partir de ferramentas/avancado/*.py.
Este arquivo é separado de conteudo/jogo.json de propósito: nada do percurso de 36 missões depende dele.
Uso: python3 ferramentas/gerar_avancado.py [--conferir]"""
import json
import sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path[:0] = [str(AQUI / "avancado"), str(AQUI)]
import automato, balanca, bancada, cofre, dossie, linhagem, sino  # noqa: E401,E402
from conteudo import L  # noqa: E402

ESTACOES = [
    ("bancada", L("Bancada de Prova", "Assay Bench"), L("Aqui o dado é testado antes de entrar: contrato, registros repetidos e a origem de cada coluna.", "Here data is tested before it comes in: contracts, repeated records and where each column comes from.")),
    ("cofre", L("Cofre dos Titulares", "Data Subjects' Vault"), L("Aqui ficam os dados das pessoas: o registro, o risco, os pedidos delas e a base que pode ser publicada.", "People's data is kept here: the record, the risk, their requests and the dataset that can be published.")),
    ("sino", L("Sino de Alarme", "Alarm Bell"), L("Quando algo vaza, ele toca e o prazo começa.", "When something leaks, it rings and the clock starts.")),
    ("automato", L("Gabinete do Autômato", "Automaton's Cabinet"), L("A máquina que decide também presta contas: enquadramento, viés e o assistente que veio de fora.", "The machine that decides is also accountable: classification, bias and the assistant from outside.")),
    ("balanca", L("Balança dos Riscos", "Scales of Risk"), L("O que tratar, o que aceitar e o que cabe em um ano.", "What to treat, what to accept and what fits in a year.")),
    ("mesa", L("Mesa do Dossiê", "Dossier Table"), L("O trabalho final: uma empresa inteira, com dados sorteados para você.", "The final piece of work: a whole company, with data drawn just for you.")),
]
MISSOES = [*bancada.M, *linhagem.M, *cofre.M, *sino.M, *automato.M, *balanca.M, *dossie.M]
ORDEM_EST = [e[0] for e in ESTACOES]
assert len(MISSOES) == 14 and len({m["id"] for m in MISSOES}) == 14
assert [ORDEM_EST.index(m["estacao"]) for m in MISSOES] == sorted(ORDEM_EST.index(m["estacao"]) for m in MISSOES)

def montar():
    return {"estacoes": [{"id": i, "nome": n, "sobre": s} for i, n, s in ESTACOES], "ordem": [m["id"] for m in MISSOES], "dossie": "av-dossie", "missoes": {m["id"]: m for m in MISSOES}}

if __name__ == "__main__":
    saida = AQUI.parent / "conteudo" / "avancado.json"
    texto = json.dumps(montar(), ensure_ascii=False, separators=(",", ":")) + "\n"
    if "--conferir" in sys.argv:
        if not saida.exists() or saida.read_text(encoding="utf-8") != texto: sys.exit("conteudo/avancado.json está desatualizado: rode python3 ferramentas/gerar_avancado.py")
        print(f"conteudo/avancado.json confere: {len(MISSOES)} missões, {sum(len(m['etapas']) for m in MISSOES)} etapas")
    else:
        saida.write_text(texto, encoding="utf-8"); print(f"{saida.name}: {len(MISSOES)} missões, {len(texto) // 1024} KB")
