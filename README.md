# Elephant.gov

**Build trust in information.**

O Arquivo Atlas guarda números que se contradizem: cada área tem o seu “faturamento oficial”. Com a elefanta Elephant, que nunca esquece de onde um dado veio, você define responsáveis, regras de qualidade e rastros que deixam a informação confiável. Jogo nº 18 da [Code Fauna](https://yucavalcante.com/code-fauna/), trilha Data & AI.

- Jogo: https://yucavalcante.com/elephant-gov/
- Ementa: https://yucavalcante.com/elephant-gov/ementa/
- Aulas para ler sem JavaScript: https://yucavalcante.com/elephant-gov/aulas/
- GDD: [docs/gdd/elephant-gov.md](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/elephant-gov.md) no hub

## O jogo

Governança de dados e de IA do zero, em português e inglês, sem instalar nada e com a primeira missão sem conta.

- **12 mundos em 4 atos** (Descobrir, Fundamentar, Investigar, Entregar), cada um um volume na estante do Arquivo: confiança nos dados, inventário e catálogo, metadados e glossário, dono e guardião (RACI), qualidade, dados mestres, linhagem, privacidade e LGPD, classificação e acesso, modelos de IA e risco, controles e auditoria, comitê e plano de governança.
- **36 missões**, cada uma um caso com abertura, etapas, um caso novo para transferir a ideia e a regra que vai para o diário. Os 4 desafios de ato fecham cada estante.
- **7 tipos de exercício**: escolha, várias certas, classificar em gavetas, ordenar, matriz RACI, laboratório de regras de qualidade e conta.
- **Ajuda em degraus**: duas dicas e depois “Ver o raciocínio” (a etapa conta como demonstração e rende metade do XP).
- **Certeza antes de responder** na primeira etapa de cada missão, revisão espaçada (Leitner), “Já sei um pouco” por ato, sequência de dias, meta semanal, 7 níveis e 10 selos.
- **Projeto final**: plano de governança para as Clínicas Saúde Clara, com 7 decisões e nota mínima 70.
- **Certificado com código** (sigla EGV), conferido pelo banco no servidor; conta com Google, GitHub ou Microsoft.
- **Nível avançado, a Casa-Forte**: mais 14 missões, contadas à parte das 36. Ficam embaixo do Arquivo, em seis estações, e cada uma abre quando o mundo ligado a ela termina. A pessoa escreve regras e contratos de dados, monta o registro de tratamento e o relatório de impacto, calcula prazos de incidente, k-anonimato e viés por grupo, enquadra sistemas no AI Act, escolhe controles com orçamento e planeja um ano. O **dossiê** final sorteia uma empresa por pessoa: nove peças, conferidas por comportamento, que precisam concordar entre si. Tem selo próprio e não entra no certificado (mínimo de 37), nos selos do curso nem na ordem das missões.
- **Leis e normas com data**: cada missão que usa lei lista as fontes conferidas em 24/12/2026 (LGPD, resoluções da ANPD, AI Act com os adiamentos do Regulamento 2026/1744, ISO/IEC 42001). É material de estudo, não aconselhamento jurídico.
- Arte em **encadernação em couro**: marchetaria sobre marroquim verde, douração a ouro só nas molduras. Elefanta-da-savana (Elephant), calau-gigante-do-sul (Rafa, aprendiz) e hipopótamo-comum (Dra. Celeste, auditora).

## Como mexer

- Conteúdo das missões: `ferramentas/ato1.py` a `ato4.py` e `ferramentas/projeto_final.py` (helpers em `ferramentas/conteudo.py`). Depois: `python3 ferramentas/gerar_conteudo.py` (escreve `conteudo/jogo.json`), `python3 ferramentas/gerar_pagina.py` (o `index.html`) e `python3 ferramentas/gerar_aulas.py` (as páginas de `aulas/`).
- Nível avançado: `ferramentas/avancado/*.py` e `python3 ferramentas/gerar_avancado.py` (escreve `conteudo/avancado.json`, separado de `conteudo/jogo.json`; rode também `scripts/gerar.py`, porque a ementa lista as missões). Motores sem página em `js/jogo/regra.js`, `motores.js` e `dossie-caso.js`; bancadas em `bancadas.js`; o lugar em `casaforte.js`; o dossiê em `dossie.js`; estilo em `css/avancado.css`. O progresso fica em `estado.avancado`, fora da chave que o banco conta para o certificado.
- Ementa: `conteudo/site.json` e `python3 scripts/gerar.py` (escreve `ementa/index.html`).
- Motor do jogo: `js/jogo/` (módulos ES, sem build). Estilo: `css/jogo.css`; aulas e 404: `css/aula.css`.
- Arte: `ferramentas/arte/` (SVG com filtros de couro, renderizado com Playwright e convertido para WebP: `python3 ferramentas/arte/renderizar.py`; a Casa-Forte: `python3 ferramentas/arte/casaforte.py`).
- Banco: `supabase/esquema.sql` (rodar uma vez no SQL Editor do projeto comum da Code Fauna).

## Testes

```sh
npm install --no-save playwright@1.66.0 axe-core@4
mkdir -p code-fauna/js && printf '// vazio\n' > code-fauna/js/medicao.js
python3 -m http.server 8765 &
node testes/jogo.mjs http://localhost:8765/          # joga as 36 missões, projeto, certificado, revisão, inglês e celular
node testes/conta.mjs http://localhost:8765/         # conta com o Supabase simulado
node testes/acessibilidade.mjs http://localhost:8765/ # axe WCAG 2.2 AA em todas as telas, 3 larguras
node testes/avancado.test.mjs                        # nível avançado sem navegador: regras, motores, textos, sorteio e estado antigo
node testes/avancado-jogo.mjs http://localhost:8765/  # joga as 14 missões avançadas (partes: lugar, missoes, dossie, tela, conta)
node testes/avancado-acessibilidade.mjs http://localhost:8765/ # axe na Casa-Forte, nas bancadas e no dossiê
```

O CI (`.github/workflows/testes.yml`, checks `conteudo` e `avancado`) roda tudo isso e confere se os arquivos gerados estão em dia. Detalhes em [ACESSIBILIDADE.md](ACESSIBILIDADE.md) e [AUDITORIA-UIUX.md](AUDITORIA-UIUX.md).

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Fontes sob SIL OFL 1.1 (`fontes/OFL.txt`); supabase-js sob MIT (`js/vendor/LICENSE`). Nome e logo seguem a política de marca da Code Fauna.
