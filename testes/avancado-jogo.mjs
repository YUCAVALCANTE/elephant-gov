// Joga o nível avançado pela interface, no Chromium. Partes, para rodar em paralelo:
//   lugar   entrada no início, a Casa-Forte em três estados (novo, no meio, curso pronto), selo, diário, certificado, m08c
//   missoes as treze missões, errando cada etapa de construir antes de acertar; e uma amostra em inglês
//   dossie  o dossiê sorteado: resposta fixa não passa, o parecer aponta a peça, o rascunho fica guardado, e a impressão
//   tela    nada por cima de nada: placas da Casa-Forte, nota do caso, estante, botões; o idioma no celular; os riscos com nome e nota
//   conta   dois aparelhos na mesma conta (Supabase simulado): o avançado dos dois lados se junta e não conta no banco
// Uso: node testes/avancado-jogo.mjs http://localhost:8765/ [parte ...]
import { createRequire } from 'module';
import { A, C, botao, jogarAvancada, jogarMissao, responder } from './ajudante.mjs';
import { gerarCaso, respostaCerta } from '../js/jogo/dossie-caso.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const partes = process.argv.slice(3);
const CHAVE = 'elephant-gov:v1';
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };
const erros = [];
const b = await chromium.launch();

const feita = () => ({ etapas: { 0: { pista: 0, demo: false } }, transf: { pista: 0 }, concluida: true, concluidaEm: Date.now() - 2 * 86400000, passo: 0, previsoes: {}, erros: [] });
// estado de antes do nível avançado: sem a chave `avancado`
const antigo = ids => ({ v: 1, ajustes: { sons: false }, licoes: {}, dias: [20000], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 900, missoes: Object.fromEntries(ids.map(i => [i, feita()])) });
const PRONTO = antigo([...C.ordem, 'projeto-final']);
PRONTO.missoes['projeto-final'].nota = 100;

async function abrir(estado, { largura = 1280, altura = 900, lang = 'pt' } = {}) {
  const ctx = await b.newContext({ viewport: { width: largura, height: altura }, locale: lang === 'pt' ? 'pt-BR' : 'en-GB', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror', e => erros.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });
  await p.addInitScript(([k, s, l]) => { if (s && !localStorage.getItem(k)) localStorage.setItem(k, s); localStorage.setItem('code-fauna-idioma', l); }, [CHAVE, estado && JSON.stringify(estado), lang]);
  return { ctx, p, ler: () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE) };
}
// index.html já traz um h1 parado: só vale quando o jogo desenhou a tela no lugar dele
const ir = async (p, hash) => { await p.goto(`${BASE}?r=${Math.random()}${hash}`); await p.waitForFunction(() => { const h = document.querySelector('main h1'); return h && !/^Elephant\.gov: /.test(h.textContent); }); };

async function lugar() {
  // quem nunca jogou vê a entrada, com o que falta, e nada está aberto
  let { ctx, p } = await abrir(null);
  await ir(p, '#/');
  ok(/Ainda fechada.*mundo 5/.test(await p.locator('.alcapao-sit').textContent()), 'a entrada aparece fechada e diz o que falta');
  await p.locator('.alcapao .btn').click();
  await p.locator('.casa-forte h1').waitFor();
  ok(await p.locator('.etiqueta.travada').count() === 14 && await p.locator('.etiqueta a').count() === 0, 'estado novo: catorze etiquetas fechadas');
  ok(/faltam 3 missões/.test(await p.locator('.etiqueta').first().textContent()), 'cada etiqueta diz o que falta');
  await ir(p, '#/missao/av-vazou'); ok(p.url().endsWith('#/casa-forte'), 'missão fechada pelo endereço volta ao lugar');
  await ir(p, '#/dossie'); ok(p.url().endsWith('#/casa-forte'), 'dossiê fechado pelo endereço volta ao lugar');
  await ctx.close();

  // no meio do curso: nada anda, nada tranca
  let ler;
  ({ ctx, p, ler } = await abrir(antigo(C.ordem.slice(0, 18))));
  await ir(p, '#/');
  ok(await p.locator('.livro.travado').count() === 5, 'no meio: os mesmos volumes fechados');
  ok(await p.locator(`.entrada a.btn[href="#/missao/${C.ordem[18]}"]`).count() === 1, 'no meio: a próxima missão do curso é a mesma');
  await ir(p, '#/casa-forte');
  ok(await p.locator('.etiqueta a').count() === A.ordem.filter(id => A.missoes[id].mundo <= 6).length, 'no meio: abertas só as dos mundos concluídos');
  await jogarAvancada(p, BASE, 'av-parecidos');
  const m = await ler();
  ok(Object.keys(m.missoes).length === 18 && m.avancado.missoes['av-parecidos'].concluida, 'a missão avançada é guardada à parte');
  await ir(p, '#/');
  ok(await p.locator(`.entrada a.btn[href="#/missao/${C.ordem[18]}"]`).count() === 1, 'depois da avançada, o curso segue de onde estava');
  ok(/1 de 14 feitas/.test(await p.locator('.alcapao-sit').textContent()), 'a entrada conta as avançadas');
  await ir(p, '#/diario'); ok(await p.locator('.razao li').count() === 19, 'a regra avançada entra no diário');
  await ctx.close();

  // curso pronto, de antes do nível avançado
  ({ ctx, p, ler } = await abrir(PRONTO));
  await ir(p, '#/certificado'); ok(await p.locator('.certificado').count() === 1 && (await p.locator('.cert-texto').textContent()).includes('36 missões'), 'curso pronto: o certificado continua');
  await ir(p, '#/projeto'); ok(p.url().endsWith('#/projeto'), 'curso pronto: o projeto continua aberto');
  await ir(p, '#/conquistas');
  const selos = await p.locator('.selos').innerText();
  ok(/0\/14/.test(await p.locator('.selo-avancado').textContent()) && await p.locator('.selos .ganho').count() >= 5, 'selos do curso ganhos e o avançado contado à parte');
  await ir(p, '#/casa-forte'); ok(await p.locator('.etiqueta a').count() === 14, 'curso pronto: tudo aberto');
  await p.evaluate(([k, ids, f]) => { const e = JSON.parse(localStorage.getItem(k)); e.avancado = { missoes: Object.fromEntries(ids.map(i => [i, f])) }; localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, A.ordem, feita()]);
  await ir(p, '#/conquistas');
  ok(await p.locator('.selos').innerText() === selos, 'as 14 avançadas não mexem nos selos do curso');
  ok(await p.locator('.selo-avancado .selo.ganho').count() === 1, 'o selo Nível avançado é ganho com as 14');
  // m08c leva à missão de k-anonimato
  await ir(p, '#/missao/m08c');
  await jogarMissao(p, BASE, 'm08c');
  ok(await p.locator('.ponte-av a[href="#/missao/av-unico"]').count() === 1, 'o fim da m08c leva a "Quem é o único do grupo?"');
  await p.locator('.ponte-av a').click(); await p.locator('.foco-corpo h1').waitFor(); ok(p.url().endsWith('#/missao/av-unico'), 'o caminho abre a missão');
  // teclado: a placa leva à estação e o foco vai junto
  await ir(p, '#/casa-forte'); await p.locator('.cf-placa.em-cofre').focus(); await p.keyboard.press('Enter');
  ok(await p.evaluate(() => document.activeElement.id) === 'ala-t-cofre', 'pelo teclado, a placa leva o foco à estação');
  // sem o arquivo do avançado, o curso abre igual
  await p.route('**/conteudo/avancado.json*', r => r.abort()); await ir(p, '#/');
  ok(await p.locator('.livro').count() === 12 && await p.locator('.alcapao').count() === 0, 'sem o arquivo avançado o curso abre normalmente');
  await ctx.close();
}

async function missoes() {
  const { ctx, p, ler } = await abrir(PRONTO);
  const lista = A.ordem.filter(id => id !== A.dossie);
  for (const id of lista) {
    await jogarAvancada(p, BASE, id, { errar: true, ok });
    ok(await p.locator('.fim h1').textContent() === 'Missão concluída', `${id} concluída`);
  }
  const e = await ler();
  ok(lista.every(id => e.avancado.missoes[id].concluida) && Object.keys(e.missoes).length === 37, 'treze guardadas à parte; o curso continua com 37');
  // entradas absurdas na bancada de regras: mensagem clara, sem travar
  const k = A.missoes['av-contrato'].etapas.findIndex(x => x.tipo === 'regra');
  await p.evaluate(([c, k]) => { const e = JSON.parse(localStorage.getItem(c)); e.avancado.missoes['av-contrato'].passo = k + 2; localStorage.setItem(c, JSON.stringify(e)); }, [CHAVE, k]);
  await ir(p, '#/missao/av-contrato');
  for (const ruim of ['(((', 'x > ', 'nada = 1', 'while (true) {}', '<img src=x onerror=alert(1)>']) {
    for (const ta of await p.locator('textarea.escrita').all()) await ta.fill(ruim);
    await botao(p, 'Verificar').click();
    ok((await p.locator('.retorno').textContent()).length > 15 && await p.locator('.retorno.ok').count() === 0, `"${ruim}" recebe uma explicação`);
  }
  await ctx.close();
  // em inglês, com as palavras da linguagem em inglês
  const en = await abrir(PRONTO, { lang: 'en' });
  const mi = A.missoes['av-contrato'];
  await ir(en.p, '#/missao/av-contrato');
  await botao(en.p, 'Start the mission').click(); await botao(en.p, 'Go to the bench').click();
  for (const ex of mi.etapas) { await responder(en.p, ex, true, 'en'); await botao(en.p, 'Check').click(); await en.p.locator('.retorno.ok').waitFor(); await botao(en.p, 'Continue').click(); }
  await en.p.locator('.piso-botoes .btn').last().click();
  ok(await en.p.locator('.fim').count() === 1, 'av-contrato inteira em inglês');
  await en.ctx.close();
}

async function preencherDossie(p, caso, respostasDe) {
  for (const [k, peca] of caso.pecas.entries()) {
    await p.locator('.aba').nth(k).click();
    await p.waitForFunction(n => document.querySelectorAll('.aba')[n]?.getAttribute('aria-current') === 'step', k);
    const molde = respostasDe ? { ...respostasDe.pecas[k].ex } : peca.ex;
    if (!respostasDe) { await limparPeca(p, peca.ex); await responder(p, molde); } else await copiar(p, peca.ex, molde);
  }
}
async function limparPeca(p, ex) { // desliga os controles que ficaram ligados
  const ligados = p.locator('.foco-corpo .regras input:checked');
  while (ex.tipo === 'controles' && await ligados.count()) await p.locator(`label[for="${await ligados.first().getAttribute('id')}"]`).click();
}
// digita num caso as respostas certas de OUTRO caso: é o que faria quem copia um gabarito
async function copiar(p, ex, outro) {
  const r = respostaCerta(outro);
  if (ex.tipo === 'preencher') {
    const cx = p.locator('.foco-corpo .cel select, .foco-corpo .cel input');
    for (let i = 0; i < Math.min(r.length, await cx.count()); i++) {
      const el = cx.nth(i);
      if (await el.evaluate(x => x.tagName) === 'SELECT') { if (await el.locator(`option[value="${r[i]}"]`).count()) await el.selectOption(r[i]); else await el.selectOption({ index: 1 }); } else await el.fill(r[i].replace('.', ','));
    }
  } else if (ex.tipo === 'regra') for (const [i, s] of r.entries()) await p.locator('textarea.escrita').nth(i).fill(s);
  else if (ex.tipo === 'controles') for (const id of r) await p.locator('.foco-corpo .regras label').nth(ex.controles.findIndex(c => c.id === id)).click();
  else await p.locator('textarea.escrita').first().fill(r);
}

async function dossie() {
  const { ctx, p, ler } = await abrir(PRONTO);
  await ir(p, '#/dossie');
  const s1 = (await ler()).avancado.missoes['av-dossie'].dossie.semente, caso = gerarCaso(s1);
  await botao(p, 'Abrir a pasta').click();
  await p.locator('.abas').waitFor();
  // em branco
  await p.locator('.aba').last().click(); await botao(p, 'Entregar ao comitê').click();
  ok(/^0 de 9/.test(await p.locator('.fim-xp').textContent()), 'dossiê em branco: nenhuma peça aceita');
  await botao(p, 'Rever a primeira devolvida').click();
  // gabarito de outro caso
  await preencherDossie(p, caso, gerarCaso(s1 + 1)); await botao(p, 'Entregar ao comitê').click();
  const aceitas = +(await p.locator('.fim-xp').textContent()).split(' ')[0];
  ok(aceitas <= 3 && !(await ler()).avancado.missoes['av-dossie'].concluida, `o gabarito de outra pessoa não passa (${aceitas} de 9 aceitas)`);
  ok((await p.locator('.parecer li.parcial').first().textContent()).length > 40, 'o comitê diz por que devolveu');
  await botao(p, 'Rever a primeira devolvida').click();
  // certo, mas com o parecer contradizendo uma peça
  await preencherDossie(p, caso);
  const lote = caso.pecas.find(x => x.id === 'parecer').ex.linhas[0].celulas[0];
  await p.locator('.cel select').first().selectOption(lote.ops.find(o => o.id !== lote.certa).id);
  await p.locator('#dos-just').fill('O lote segue a regra da casa; o risco fica no apetite.');
  await botao(p, 'Entregar ao comitê').click();
  ok(/^8 de 9/.test(await p.locator('.fim-xp').textContent()) && /contradiz/.test(await p.locator('.parecer li.parcial').textContent()), 'parecer que contradiz a peça é devolvido');
  // sai e volta: o rascunho está lá
  await ir(p, '#/casa-forte'); ok(await p.locator('.etiqueta.emAndamento').count() === 1, 'dossiê em andamento aparece na Mesa');
  await ir(p, '#/dossie'); await botao(p, 'Voltar à mesa').click(); await p.locator('.aba').last().click();
  ok(await p.locator('#dos-just').inputValue() !== '' && await p.locator('.cel select').nth(1).inputValue() !== '', 'o rascunho volta depois de sair');
  await p.locator('.cel select').first().selectOption(lote.certa);
  await botao(p, 'Entregar ao comitê').click();
  ok(/aprovou/.test(await p.locator('.foco-corpo h1').textContent()), `caso ${s1}: dossiê aprovado com as nove peças certas`);
  ok(await p.locator('.dossie-papel section').count() === 10 && /não é parecer jurídico/.test(await p.locator('.dossie-papel').textContent()), 'dossiê para imprimir com as nove peças, a justificativa e o aviso');
  const e = await ler();
  ok(e.avancado.missoes['av-dossie'].concluida && Object.keys(e.missoes).length === 37, 'o dossiê é guardado à parte');
  await botao(p, 'Sortear outra empresa').click();
  const e2 = (await ler()).avancado.missoes['av-dossie'];
  ok(e2.dossie.semente !== s1 && e2.concluida, 'outro sorteio traz outro caso e mantém a conclusão');
  await ctx.close();
}

async function tela() {
  const caixas = (p, sel) => p.locator(sel).evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return { n: e.className || e.tagName, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
  const cruza = (a, c) => a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1;
  const passo = (id, n) => { const e = structuredClone(PRONTO); e.avancado = { missoes: { [id]: { ...feita(), concluida: false, passo: n } } }; return e; };
  for (const lang of ['pt', 'en']) for (const largura of [1440, 1024, 768, 390, 320]) {
    const { ctx, p } = await abrir(PRONTO, { largura, lang });
    await ir(p, '#/casa-forte'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const pl = await caixas(p, '.cf-placa');
    ok(pl.length === 6 && !pl.some((a, i) => pl.slice(i + 1).some(c => cruza(a, c))), `${lang} ${largura}: as seis placas não se cobrem`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang} ${largura}: a Casa-Forte não rola para o lado`);
    if (largura >= 390) ok(await p.locator('.topo-acoes .idioma').isVisible(), `${lang} ${largura}: a troca de idioma está à vista`);
    await ctx.close();
  }
  for (const [largura, altura] of [[1440, 900], [1366, 680], [1100, 600]]) for (const id of A.ordem.filter(i => i !== A.dossie)) {
    const { ctx, p } = await abrir(passo(id, 2), { largura, altura });
    await ir(p, `#/missao/${id}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    const [nota] = await caixas(p, '.caso-preso'), resto = await caixas(p, '.lado-estante, .lado-base .balao');
    ok(nota && !resto.some(c => cruza(nota, c)), `${id} em ${largura}x${altura}: a nota do caso fica livre`);
    ok(await p.locator('.piso-botoes .btn').last().evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), `${id} em ${largura}x${altura}: nada cobre o botão de verificar`);
    await ctx.close();
  }
  // tablet: a ficha do caso passa por trás da barra; celular: a coluna Grupo do k-anonimato cabe sem rolar de lado
  for (const id of A.ordem.filter(i => i !== A.dossie)) for (const largura of [768, 1000]) {
    const { ctx, p } = await abrir(passo(id, 3), { largura, altura: 1024 });
    await ir(p, `#/missao/${id}`); await p.evaluate(() => document.fonts.ready);
    let livre = true;
    for (const y of [0, 200, 400, 600]) { await p.evaluate(y => scrollTo(0, y), y); livre &&= await p.locator('.piso-botoes .btn').evaluateAll(l => l.every(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })); }
    ok(livre, `${id} em ${largura}: a ficha do caso não cobre os botões`);
    await ctx.close();
  }
  for (const lang of ['pt', 'en']) for (const largura of [390, 360]) for (const n of A.missoes['av-unico'].etapas.flatMap((x, i) => x.tipo === 'grupos' ? [i + 2] : [])) {
    const { ctx, p } = await abrir(passo('av-unico', n), { largura, lang });
    await ir(p, '#/missao/av-unico'); await p.evaluate(() => document.fonts.ready);
    for (const nivel of ['0', '2']) {
      for (const s of await p.locator('.bancada select').all()) await s.selectOption(nivel);
      ok(await p.locator('.tab-grupos').evaluate(e => e.parentElement.scrollWidth <= e.parentElement.clientWidth + 1), `${lang} ${largura} passo ${n} nível ${nivel}: a tabela do k-anonimato cabe na tela`);
    }
    await ctx.close();
  }
  const k = A.missoes['av-matriz'].etapas.findIndex(x => x.tipo === 'controles');
  const { ctx, p } = await abrir(passo('av-matriz', k + 2), { largura: 390 });
  await ir(p, '#/missao/av-matriz');
  const [riscos] = await caixas(p, '.riscos'), [regra] = await caixas(p, '.bancada .regra');
  ok(riscos.b <= regra.t, 'balança: os riscos, com nome e nota, vêm antes dos controles');
  ok(/prob\. \d × imp\. \d = \d+/.test(await p.locator('.riscos li').first().textContent()) && /probabilidade −\d/.test(await p.locator('.bancada .regra').first().textContent()), 'balança: conta e efeitos por extenso');
  await ctx.close();
}

async function conta() {
  const SB = 'https://mssudkzjvzbbdnlwnxso.supabase.co', agora = Math.floor(Date.now() / 1000), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'teste@example.com', user_metadata: { full_name: 'Pessoa Teste' }, app_metadata: { provider: 'github' } };
  const sessao = JSON.stringify({ access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, role: 'authenticated', exp: agora + 3600 })}.teste`, refresh_token: 'teste', token_type: 'bearer', expires_in: 3600, expires_at: agora + 3600, user });
  const nuvem = { ...antigo(C.ordem.slice(0, 24)), avancado: { missoes: { 'av-coluna': feita(), 'av-dossie': { ...feita(), concluida: false, dossie: { semente: 9, respostas: {}, em: 20 } } } } };
  const { ctx, p, ler } = await abrir({ ...antigo(C.ordem.slice(0, 20)), avancado: { missoes: { 'av-contrato': feita() } } });
  await p.addInitScript(([k, s]) => localStorage.setItem(k, s), ['sb-mssudkzjvzbbdnlwnxso-auth-token', sessao]);
  let gravado = null;
  await ctx.route(SB + '/**', r => {
    const q = r.request(), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
    if (!q.url().includes('/rest/v1/progresso')) return r.fulfill({ headers, json: q.url().includes('settings') ? { external: { github: true } } : user });
    if (q.method() === 'GET') { const linha = { progresso: nuvem, dados: nuvem, estado: nuvem }; return r.fulfill({ headers, json: /vnd\.pgrst\.object/.test(q.headers().accept || '') ? linha : [linha] }); }
    gravado = q.postDataJSON(); return r.fulfill({ status: 201, headers });
  });
  await ir(p, '#/');
  await p.waitForFunction(k => JSON.parse(localStorage.getItem(k)).avancado?.missoes['av-coluna'], CHAVE).catch(() => {});
  const e = await ler();
  ok(e.avancado.missoes['av-coluna']?.concluida && e.avancado.missoes['av-contrato']?.concluida, 'conta: as avançadas dos dois aparelhos ficam');
  ok(e.avancado.missoes['av-dossie']?.dossie?.semente === 9, 'conta: o rascunho do dossiê chega ao outro aparelho');
  ok(Object.keys(e.missoes).length === 24, 'conta: o curso se junta como antes');
  for (let i = 0; i < 40 && !gravado; i++) await p.waitForTimeout(250);
  const linha = [].concat(gravado || {})[0], env = Object.values(linha).find(v => v?.missoes) || {};
  ok(env.avancado?.missoes?.['av-contrato'] && !Object.keys(env.missoes || {}).some(k => k.startsWith('av-')), 'conta: grava o avançado fora da chave que o banco conta');
  await ctx.close();
}

const TODAS = { lugar, missoes, dossie, tela, conta };
for (const n of partes.length ? partes : Object.keys(TODAS)) { const t = Date.now(); await TODAS[n](); console.log(`  ${n}: ${Math.round((Date.now() - t) / 1000)} s`); }
ok(!erros.length, 'sem erros de JavaScript: ' + erros.slice(0, 5).join(' | '));
await b.close();
console.log(`nível avançado: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
