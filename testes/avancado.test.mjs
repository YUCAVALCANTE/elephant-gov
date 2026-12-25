// Nível avançado, sem navegador: a linguagem das regras, os motores, os textos e o estado.
// Uso: node testes/avancado.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { A, C } from './ajudante.mjs';
import { rodar, emObjetos, parecido, ErroDeRegra } from '../js/jogo/regra.js';
import { diasUteis, somarDias, lerData, medirGrupos, residual, conferirRoteiro, lerLinhagem, impacto, lerContrato, quebras } from '../js/jogo/motores.js';
import { gerarCaso, respostaCerta } from '../js/jogo/dossie-caso.js';

const guardado = new Map();
globalThis.localStorage = { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) };
const E = await import('../js/jogo/estado.js');
const P = await import('../js/jogo/progresso.js');
const { calcularConquistas } = await import('../js/jogo/conquistas.js');
const CC = { ...C, avancado: A };
const etapas = Object.values(A.missoes).flatMap(m => m.etapas.map((ex, i) => ({ ex, onde: `${m.id} etapa ${i + 1}` })));
const doTipo = t => etapas.filter(e => e.ex.tipo === t);
const cru = (l, lg) => l.map(v => v && typeof v === 'object' ? v[lg] : v);

test('catorze missões, seis estações, ids novos e nada misturado ao curso', () => {
  assert.equal(A.ordem.length, 14); assert.equal(A.estacoes.length, 6); assert.equal(C.ordem.length, 36);
  for (const id of A.ordem) { assert.match(id, /^av-/); assert.ok(!C.missoes[id]); assert.ok(A.missoes[id].mundo >= 1 && A.missoes[id].mundo <= 12); }
});

test('todo texto existe em português e em inglês, sem travessão de enfeite', () => {
  const ver = (o, c) => { if (Array.isArray(o)) o.forEach((x, i) => ver(x, `${c}[${i}]`)); else if (o && typeof o === 'object') { if ('pt' in o || 'en' in o) { assert.ok(o.pt && o.en, c); assert.ok(!/ [—–] /.test(o.pt + o.en), `travessão em ${c}`); } else for (const [k, v] of Object.entries(o)) ver(v, `${c}.${k}`); } };
  ver(A, 'avancado');
  for (const s of [1, 77, 4242]) ver(gerarCaso(s), `caso ${s}`);
});

test('a última etapa de cada missão é construção, e não marcar alternativa', () => {
  for (const id of A.ordem) if (id !== A.dossie) assert.ok(['regra', 'preencher', 'grupos', 'controles', 'roteiro', 'linhagem', 'contrato'].includes(A.missoes[id].etapas.at(-1).tipo), id);
  for (const id of A.ordem) if (id !== A.dossie) assert.ok(A.missoes[id].etapas.length >= 4 && A.missoes[id].etapas.length <= 6, id);
});

test('linguagem das regras: contas, vazio, contagem, listas, dias e os dois idiomas', () => {
  const t = emObjetos(['a', 'n', 'd'], [['x', 5, '2026-01-10'], ['x', null, '2026-01-31'], [null, 7.5, null]]);
  const r = s => rodar(s, ['a', 'n', 'd'], t);
  assert.deepEqual(r('n > 4 e n < 8'), [true, false, true]);
  assert.deepEqual(r('n = vazio'), [false, true, false]);
  assert.deepEqual(r('conta(a) = 1'), rodar('count(a) = 1', ['a', 'n', 'd'], t));
  assert.deepEqual(r('a em ("x", "y")'), [true, true, false]);
  assert.deepEqual(r('n >= 7,5'), [false, false, true]);
  assert.deepEqual(r('dias(d, "2026-01-31") > 20'), [true, false, false]);
  for (const ruim of ['', 'n >', 'zzz = 1', 'conta(', 'n = 1 1', '('.repeat(80) + 'n']) assert.throws(() => r(ruim), ErroDeRegra, ruim);
  assert.equal(parecido('Mercado Bom Preço', 'mercado bom preco'), 1);
});

test('regras: a solução oficial dá o mesmo nos dois idiomas e separa alguém', () => {
  for (const { ex, onde } of doTipo('regra')) {
    const campos = ex.colunas.map(c => c.id), todas = [...ex.linhas, ...(ex.ocultas || []).map(o => o.l)];
    for (const [i, r] of ex.regras.entries()) {
      const f = lg => rodar(typeof r.solucao === 'string' ? r.solucao : r.solucao[lg], campos, emObjetos(campos, todas.map(l => cru(l, lg))));
      const pt = f('pt'); assert.deepEqual(pt, f('en'), `${onde} regra ${i + 1}`);
      assert.ok(pt.includes(true) && pt.includes(false), `${onde} regra ${i + 1} precisa aceitar alguém e barrar alguém`);
    }
    assert.ok(ex.ocultas?.length >= 2, `${onde}: sem registros guardados, dá para decorar a tela`);
  }
});

test('datas: dias úteis com feriado, prazo e formatos', () => {
  const f = ['2027-04-21'];
  assert.equal(diasUteis('2027-04-19', 3, f), '2027-04-23');
  assert.equal(diasUteis('2027-04-23', 20, f), '2027-05-21');
  assert.equal(diasUteis('2027-04-23', 3, f), '2027-04-28');
  assert.equal(somarDias('2026-11-20', 15), '2026-12-05');
  assert.equal(lerData('5/12/2026'), '2026-12-05'); assert.equal(lerData('31/02/2026'), null); assert.equal(lerData('ontem'), null);
});

test('preencher: a resposta certa nunca aparece como erro comum, e todo erro previsto tem texto', () => {
  for (const { ex, onde } of doTipo('preencher')) for (const c of ex.linhas.flatMap(l => l.celulas)) {
    if (c.t === 'num') for (const [v, m] of c.erros) { assert.ok(Math.abs(v - c.r) > c.tol, `${onde}: erro igual à resposta`); assert.ok(m.pt && m.en); }
    if (c.t === 'data') { assert.ok(!c.erros?.[c.r], onde); assert.ok(lerData(c.r)); }
    if (c.t === 'sel') { const ops = c.lista ? ex.listas[c.lista] : c.ops; assert.ok(ops.length >= 2, onde); assert.ok(!c.porque?.[c.certa], onde); }
  }
});

test('grupos: há saída, ela é rara, e o caminho fácil não passa', () => {
  for (const { ex, onde } of doTipo('grupos')) {
    const passa = (n, f) => { const m = medirGrupos(ex, n, f); return m.k >= ex.meta.k && m.l >= (ex.meta.l || 0) && m.perda <= ex.meta.perda && f.length <= ex.meta.fora; };
    assert.ok(passa(ex.solucao.niveis, ex.solucao.fora), onde);
    let n = 0;
    for (let a = 0; a < ex.campos[0].niveis.length; a++) for (let b = 0; b < ex.campos[1].niveis.length; b++) for (let f = -1; f < ex.linhas.length; f++) if (passa([a, b], f < 0 ? [] : [f])) n++;
    assert.ok(n >= 1 && n <= 3, `${onde}: ${n} saídas`);
    assert.ok(!passa(ex.campos.map(() => 0), []), onde); assert.ok(!passa(ex.campos.map(c => c.niveis.length - 1), []), onde);
  }
});

test('controles: a solução cabe, e ligar tudo ou só o mais barato não resolve', () => {
  for (const { ex, onde } of doTipo('controles')) {
    const passa = l => { const r = residual(ex, l); return r.custo <= ex.orcamento && r.riscos.every(x => x.nota <= ex.apetite); };
    assert.ok(passa(ex.solucao), onde); assert.ok(!passa(ex.controles.map(c => c.id)), onde);
    for (const c of ex.controles) assert.ok(!passa([c.id]), `${onde}: ${c.id} sozinho resolve`);
  }
});

test('roteiro: a solução passa, e pôr tudo no começo ou em ordem não', () => {
  for (const { ex, onde } of doTipo('roteiro')) {
    assert.deepEqual(conferirRoteiro(ex, ex.solucao).problemas, [], onde);
    assert.ok(conferirRoteiro(ex, Object.fromEntries(ex.itens.map(i => [i.id, 1]))).problemas.length, onde);
    assert.ok(conferirRoteiro(ex, Object.fromEntries(ex.itens.map((i, k) => [i.id, k % ex.trimestres + 1]))).problemas.length, onde);
  }
});

test('linhagem e contrato: soluções leem, e o mapa responde o impacto', () => {
  for (const { ex, onde } of doTipo('linhagem')) { const a = lerLinhagem(ex.solucao.pt || ex.solucao, ex.colunas); assert.ok(a.length > 3, onde); assert.ok(impacto(a, a[0][0]).length, onde); assert.throws(() => lerLinhagem('nada <- coisa', ex.colunas)); }
  for (const { ex, onde } of doTipo('contrato')) for (const lg of ['pt', 'en']) for (const l of [...ex.lotes, ...ex.ocultos]) assert.equal(!quebras(lerContrato(ex.solucao[lg]), l).length, l.aceitar, `${onde} ${lg} ${l.nome.pt}`);
});

test('dossiê: a mesma semente dá o mesmo caso, e cada caso pede outra resposta', () => {
  assert.deepEqual(gerarCaso(31), gerarCaso(31));
  const vistas = new Set(), decisoes = new Set(), porPeca = {};
  for (let s = 1; s <= 400; s++) {
    const c = gerarCaso(s); assert.equal(c.pecas.length, 9);
    for (const p of c.pecas) (porPeca[p.id] ||= new Set()).add(JSON.stringify(respostaCerta(p.ex)));
    vistas.add(JSON.stringify(c.pecas.map(p => respostaCerta(p.ex)))); decisoes.add(c.pecas[8].ex.linhas[0].celulas.map(x => x.certa).join());
  }
  assert.equal(vistas.size, 400); assert.equal(decisoes.size, 18, 'todas as combinações de decisão aparecem');
  for (const [id, r] of Object.entries(porPeca)) assert.ok(r.size >= 12, `${id}: só ${r.size} respostas possíveis`);
});

test('dossiê: o parecer sempre combina com as peças, e as contas fecham', () => {
  for (let s = 1; s <= 300; s++) {
    const p = Object.fromEntries(gerarCaso(s).pecas.map(x => [x.id, x.ex])), cel = ex => ex.linhas.flatMap(l => l.celulas);
    assert.equal(cel(p.parecer)[0].certa, cel(p.entrega)[2].certa); assert.equal(cel(p.parecer)[1].certa, cel(p.incidente)[1].certa); assert.equal(cel(p.parecer)[2].certa, cel(p.ia)[5].certa);
    const r = residual(p.riscos, p.riscos.solucao); assert.ok(r.custo === p.riscos.orcamento && r.riscos.every(x => x.nota <= p.riscos.apetite));
    for (const ex of Object.values(p)) if (ex.tipo === 'preencher') for (const c of cel(ex)) if (c.t === 'sel') { const ops = c.lista ? ex.listas[c.lista] : c.ops; assert.ok(ops.some(o => o.id === c.certa) && !c.porque[c.certa]); }
  }
});

// ---------- o que já existia continua de pé ----------
const feita = () => ({ etapas: { 0: { pista: 0, demo: false } }, transf: { pista: 0 }, concluida: true, concluidaEm: 1, passo: 0, previsoes: {}, erros: [] });
const antigo = ids => ({ v: 1, ajustes: { sons: false }, licoes: {}, dias: [20000], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 900, missoes: Object.fromEntries(ids.map(i => [i, feita()])) });
const abrir = st => { guardado.set('elephant-gov:v1', JSON.stringify(st)); return E.carregar(); };

test('estado antigo com o curso pronto: 37 concluídas, selos iguais, tudo aberto no avançado', () => {
  const st = antigo([...C.ordem, 'projeto-final']); st.missoes['projeto-final'].nota = 100;
  abrir(st);
  const selos = calcularConquistas(CC, E.estado()).map(c => [c.id, c.a, c.b]);
  assert.equal(P.totalFeitas(CC), 36); assert.equal(P.proximaMissao(CC), null);
  assert.ok(A.ordem.every(id => P.liberada(CC, id)));
  for (const id of A.ordem) E.concluirMissao(id);
  assert.deepEqual(calcularConquistas(CC, E.estado()).map(c => [c.id, c.a, c.b]), selos, 'selos do curso não mudam');
  const nuvem = E.progresso();
  assert.equal(Object.values(nuvem.missoes).filter(m => m.concluida).length, 37, 'o banco conta 37, como antes');
  assert.ok(!Object.keys(nuvem.missoes).some(k => k.startsWith('av-')));
  assert.equal(P.avancadasFeitas(CC), 14);
});

test('estado no meio do curso: a próxima missão, os cadeados e o projeto não mudam', () => {
  const ids = C.ordem.slice(0, 13); abrir(antigo(ids));
  assert.equal(P.proximaMissao(CC), C.ordem[13]); assert.ok(!P.liberada(CC, C.ordem[14]));
  const abertas = A.ordem.filter(id => P.liberada(CC, id));
  assert.deepEqual(abertas, A.ordem.filter(id => A.missoes[id].mundo <= 4));
  E.concluirMissao(A.ordem[0]);
  assert.equal(P.proximaMissao(CC), C.ordem[13]); assert.ok(!P.liberada(CC, C.ordem[14])); assert.equal(P.totalFeitas(CC), 13);
});

test('fazer só missões avançadas não aproxima do certificado', () => {
  abrir(antigo([])); for (const id of A.ordem) E.concluirMissao(id);
  assert.equal(Object.keys(E.progresso().missoes).length, 0);
});

test('conta: juntar aparelhos preserva o avançado dos dois lados e o dossiê mais novo', () => {
  abrir({ ...antigo(['m01a']), avancado: { missoes: { 'av-contrato': feita(), 'av-dossie': { ...feita(), concluida: false, dossie: { semente: 5, respostas: { a: 1 }, em: 10 } } } } });
  E.juntarProgresso({ v: 1, missoes: { m01b: feita() }, avancado: { missoes: { 'av-coluna': feita(), 'av-dossie': { ...feita(), concluida: true, dossie: { semente: 9, respostas: {}, em: 20 } } } } });
  const e = E.estado();
  assert.ok(e.missoes.m01a && e.missoes.m01b && e.avancado.missoes['av-contrato'].concluida && e.avancado.missoes['av-coluna'].concluida);
  assert.equal(e.avancado.missoes['av-dossie'].dossie.semente, 9); assert.ok(e.avancado.missoes['av-dossie'].concluida);
  // uma pasta aberta e nunca usada (em 0) não toma o lugar do rascunho que vem da conta
  E.missao('av-dossie').dossie = { semente: 3, respostas: {}, em: 0 };
  E.juntarProgresso({ v: 1, missoes: {}, avancado: { missoes: { 'av-dossie': { ...feita(), dossie: { semente: 9, respostas: { a: 1 }, em: 20 } } } } });
  assert.equal(E.estado().avancado.missoes['av-dossie'].dossie.semente, 9);
  E.juntarProgresso({ v: 1, missoes: { m01c: feita() } }); // conta de antes do nível avançado
  assert.ok(E.estado().avancado.missoes['av-contrato'].concluida);
});

test('o progresso cheio cabe com folga no limite do banco (200 KB)', () => {
  abrir(antigo([...C.ordem, 'projeto-final']));
  for (const id of A.ordem) { const m = E.missao(id); for (let i = 0; i < 6; i++) m.etapas[i] = { pista: 2, demo: false, em: Date.now() }; m.erros = Array(10).fill('x'.repeat(200)); m.concluida = true; }
  E.missao('av-dossie').dossie = { semente: 999999, respostas: { a: 'x'.repeat(9000), b: 'x'.repeat(3000) }, texto: 'x'.repeat(1200), em: 1 };
  assert.ok(JSON.stringify(E.progresso()).length < 100_000);
});
