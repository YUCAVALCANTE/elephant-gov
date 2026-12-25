// Acessibilidade do nível avançado: a mesma auditoria do curso (testes/auditoria.mjs) na entrada, na Casa-Forte, na lição,
// em cada tipo de bancada (vazia, com erro e com acerto) e na Mesa do Dossiê, no computador, no iPhone e em 320 px.
// Uso: node testes/avancado-acessibilidade.mjs http://localhost:8765/ [computador|iphone|320 ...]
import fs from 'fs';
import { createRequire } from 'module';
import { A, C, botao, responder } from './ajudante.mjs';
import { auditoria } from './auditoria.mjs';
import { gerarCaso, respostaCerta } from '../js/jogo/dossie-caso.js';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const { auditar, total } = auditoria(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const CHAVE = 'elephant-gov:v1';
const feita = () => ({ etapas: { 0: { pista: 0, demo: false } }, transf: null, concluida: true, concluidaEm: Date.now() - 2 * 86400000, passo: 0, previsoes: {}, erros: [] });
const estado = ids => ({ v: 1, ajustes: { textoMaior: false, contraste: false, animacoes: null, sons: false, metricas: true }, licoes: {}, dias: [], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 400, missoes: Object.fromEntries(ids.map(i => [i, feita()])), avancado: { missoes: { 'av-contrato': feita() } } });

// uma etapa por tipo de bancada nova
const alvos = [];
for (const tipo of ['regra', 'preencher', 'grupos', 'controles', 'roteiro', 'linhagem', 'contrato'])
  for (const id of A.ordem) { const k = A.missoes[id].etapas.findIndex(e => e.tipo === tipo); if (k >= 0) { alvos.push({ tipo, id, k }); break; } }
if (alvos.length !== 7) throw new Error('falta uma bancada na auditoria');

const b = await chromium.launch();
const telas = { computador: { viewport: { width: 1280, height: 900 } }, iphone: devices['iPhone 13'], 320: { viewport: { width: 320, height: 640 } } };
const quais = process.argv.slice(3);
for (const rot of quais.length ? quais : Object.keys(telas)) for (const lang of ['pt', 'en']) {
  const pt = lang === 'pt';
  const ctx = await b.newContext({ ...telas[rot], bypassCSP: true, locale: pt ? 'pt-BR' : 'en-GB', reducedMotion: pt ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  await p.addInitScript(([k, s, l]) => { if (!localStorage.getItem(k)) { localStorage.setItem(k, s); localStorage.setItem('code-fauna-idioma', l); } }, [CHAVE, JSON.stringify(estado(C.ordem.slice(0, 24))), lang]);
  const n = t => `${rot} ${lang} · ${t}`;
  let vez = 0;
  const ir = async hash => { await p.goto(`${BASE}?a=${++vez}${hash}`); await p.waitForFunction(() => { const h = document.querySelector('main h1'); return h && !/^Elephant\.gov: /.test(h.textContent); }); };
  const guardar = f => p.evaluate(([k, s]) => { const e = JSON.parse(localStorage.getItem(k)); Object.assign(e, new Function('e', s)(e)); localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, f]);
  await ir('#/'); await auditar(p, n('início com a entrada'));
  await ir('#/casa-forte'); await auditar(p, n('Casa-Forte no meio do curso'));
  await guardar(`e.missoes = ${JSON.stringify(estado(C.ordem).missoes)}; return e`);
  await ir('#/casa-forte'); await auditar(p, n('Casa-Forte aberta'));
  await ir('#/conquistas'); await auditar(p, n('selo avançado'));
  await ir('#/diario'); await auditar(p, n('diário'));
  await ir('#/missao/av-vazou'); await auditar(p, n('abertura'));
  await p.locator('.piso-botoes .btn').last().click(); await p.locator('.fontes summary').click(); await auditar(p, n('lição'));
  for (const a of alvos) {
    const ex = A.missoes[a.id].etapas[a.k];
    await guardar(`(e.avancado.missoes['${a.id}'] ||= ${JSON.stringify({ ...feita(), concluida: false })}).passo = ${a.k + 2}; return e`);
    await ir(`#/missao/${a.id}`); await auditar(p, n(`bancada (${a.tipo})`));
    if (!pt) continue;
    await responder(p, ex, false); await p.locator('.piso-botoes .btn').last().click(); await p.locator('.retorno.nao').waitFor(); await auditar(p, n(`erro (${a.tipo})`));
    if (a.tipo === 'controles') await p.locator('.foco-corpo .regras label').first().click();
    await responder(p, ex); await p.locator('.piso-botoes .btn').last().click(); await p.locator('.retorno.ok').waitFor(); await auditar(p, n(`acerto (${a.tipo})`));
  }
  // a Mesa do Dossiê, com um caso fixo já preenchido e um erro
  const caso = gerarCaso(2027), respostas = Object.fromEntries(caso.pecas.map(x => [x.id, x.ex.tipo === 'preencher' ? respostaCerta(x.ex, lang).map(v => pt ? v.replace(/^(\d+)\.(\d+)$/, '$1,$2') : v) : respostaCerta(x.ex, lang)]));
  const erro = respostas.inventario[0];
  respostas.inventario[0] = 'pub';
  await guardar(`e.avancado.missoes['av-dossie'] = { ...${JSON.stringify(feita())}, concluida: false, dossie: { semente: 2027, respostas: ${JSON.stringify(respostas)}, entregas: 0, texto: 'ok', em: 1 } }; return e`);
  await ir('#/dossie'); await auditar(p, n('dossiê, abertura'));
  await p.locator('.piso-botoes .btn').last().click();
  for (const k of [0, 1, 2, 4, 6, 8]) { await p.locator('.aba').nth(k).click(); if (k === 0) await p.locator('.pasta summary').click(); await auditar(p, n(`dossiê, peça ${k + 1}`)); }
  await p.locator('.piso-botoes .btn').last().click(); await p.locator('.parecer').waitFor(); await auditar(p, n('dossiê devolvido'));
  await p.locator('.parecer .btn').first().click(); await auditar(p, n('peça devolvida'));
  await p.locator('.foco-corpo .cel select').first().selectOption(erro); await p.locator('.piso-botoes .btn').last().click();
  if (!await p.locator('.dossie-papel').count()) throw new Error('o dossiê 2027 deveria ser aprovado');
  await p.locator('.dossie-papel summary').click(); await auditar(p, n('dossiê aprovado'));
  await ctx.close();
}
await b.close();
console.log(total() ? `\n${total()} problema(s).` : '\nNenhum problema encontrado.');
process.exit(total() ? 1 : 0);
