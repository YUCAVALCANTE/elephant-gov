// Ajudante dos testes: responde cada tipo de exercício pela interface, usando a resposta certa do conteúdo.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
export const A = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/avancado.json'), 'utf8'));
const tx = (o, l = 'pt') => typeof o === 'string' ? o : o[l];
const limpa = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

function combinacaoDeRegras(ex) {
  const n = ex.regras.length, alvo = [...ex.ruins].sort().join();
  for (let m = 1; m < 1 << n; m++) {
    const u = new Set();
    ex.regras.forEach((r, i) => { if (m & (1 << i)) r.pega.forEach(x => u.add(x)); });
    if ([...u].sort().join() === alvo) return ex.regras.map((_, i) => i).filter(i => m & (1 << i));
  }
  throw new Error('regras sem solução');
}

export async function responder(p, ex, certo = true, l = 'pt') {
  const corpo = p.locator('.foco-corpo');
  if (ex.tipo === 'escolha') {
    const i = ex.opcoes.findIndex(o => o.certa === certo);
    await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'multipla') {
    for (const [i, o] of ex.opcoes.entries()) if (o.certa) await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'classificar') {
    for (const [i, it] of ex.itens.entries()) {
      const k = ex.categorias.findIndex(c => c.id === it.cat);
      await corpo.locator('fieldset.item-cl').nth(i).locator('.gaveta-op').nth(k).click();
    }
  } else if (ex.tipo === 'ordenar') {
    const certos = ex.itens.map(o => limpa(tx(o, l)));
    for (let pos = 0; pos < certos.length; pos++) {
      for (let g = 0; g < 20; g++) {
        const atuais = (await corpo.locator('.ord-item .ft').allTextContents()).map(limpa);
        const onde = atuais.indexOf(certos[pos]);
        if (onde === pos) break;
        await corpo.locator('.ord-item').nth(onde).locator('.ord-btn').first().click();
      }
    }
  } else if (ex.tipo === 'raci') {
    const sel = corpo.locator('table.raci tbody select');
    let k = 0;
    for (const a of ex.atividades) for (const ch of a.resp) await sel.nth(k++).selectOption(ch === '-' ? '' : ch);
  } else if (ex.tipo === 'regras') {
    for (const i of combinacaoDeRegras(ex)) await corpo.locator('.regras label').nth(i).click();
  } else if (ex.tipo === 'numero') {
    await corpo.locator('input.num-campo').fill(String(ex.resposta).replace('.', l === 'pt' ? ',' : '.'));
  } else await responderBancada(corpo, ex, certo, l);
}

// Bancadas do nível avançado: escreve, escolhe e marca pela interface, como a pessoa faria.
const dataBR = iso => iso.split('-').reverse().join('/');
export async function responderBancada(corpo, ex, certo = true, l = 'pt') {
  if (ex.tipo === 'regra') {
    for (const [i, r] of ex.regras.entries()) await corpo.locator('textarea.escrita').nth(i).fill(certo ? tx(r.solucao, l) : '1 = 1');
  } else if (ex.tipo === 'preencher') {
    const cels = ex.linhas.flatMap(x => x.celulas);
    for (const [i, c] of cels.entries()) {
      const cx = corpo.locator('.cel select, .cel input').nth(i);
      if (c.t === 'sel') await cx.selectOption(certo ? [].concat(c.certa)[0] : (c.lista ? ex.listas[c.lista] : c.ops).find(o => ![].concat(c.certa).includes(o.id)).id);
      else await cx.fill(certo ? (c.t === 'data' ? dataBR(c.r) : String(c.r).replace('.', l === 'pt' ? ',' : '.')) : c.t === 'data' ? '01/01/2001' : '987654');
    }
  } else if (ex.tipo === 'grupos') {
    for (const [i, n] of (certo ? ex.solucao.niveis : ex.campos.map(() => 0)).entries()) await corpo.locator('.folha-campos select').nth(i).selectOption(String(n));
    for (const i of certo ? ex.solucao.fora : []) await corpo.locator('.cx-linha input').nth(i).check();
  } else if (ex.tipo === 'controles') {
    for (const [i, c] of ex.controles.entries()) if (certo ? ex.solucao.includes(c.id) : i === 0) await corpo.locator('.regras label').nth(i).click();
  } else if (ex.tipo === 'roteiro') {
    for (const [i, it] of ex.itens.entries()) await corpo.locator('.folhas select').nth(i).selectOption(String(certo ? ex.solucao[it.id] : 1));
  } else if (ex.tipo === 'linhagem' || ex.tipo === 'contrato') {
    await corpo.locator('textarea.escrita').fill(certo ? tx(ex.solucao, l) : ex.tipo === 'contrato' ? 'linhas: mínimo 1' : `${ex.colunas.at(-1)} <- ${ex.colunas[0]}`);
  } else throw new Error('tipo ' + ex.tipo);
}

export const botao = (p, nome) => p.locator('.piso-botoes .btn', { hasText: nome });

// Joga uma missão inteira; devolve a página na tela de fim
export async function jogarMissao(p, base, id, { aoExercicio } = {}) {
  const mi = C.missoes[id];
  // começa do início da missão (sem retomar de onde parou) e recarrega a página
  await p.evaluate(m => { try { const e = JSON.parse(localStorage.getItem('elephant-gov:v1')); if (e?.missoes?.[m]) { e.missoes[m].passo = 0; localStorage.setItem('elephant-gov:v1', JSON.stringify(e)); } } catch { /* nada */ } }, id).catch(() => {});
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  for (const [k, ex] of [...mi.etapas, mi.transf].entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (aoExercicio) await aoExercicio(ex, k);
    await responder(p, ex);
    await botao(p, 'Verificar').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 3000 }).catch(async () => {
      throw new Error(`${id} exercício ${k + 1} (${ex.tipo}) não ficou certo: ${await p.locator('.retorno').textContent().catch(() => '')}`);
    });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}

export async function fazerProjeto(p, base) {
  await p.goto(`${base}#/projeto`);
  await botao(p, 'Começar o plano').click();
  for (const d of C.projeto.decisoes) {
    const melhor = d.opcoes.reduce((m, o, i) => o.pontos > d.opcoes[m].pontos ? i : m, 0);
    await p.locator('.foco-corpo .fichas label').nth(melhor).click();
    await botao(p, 'Registrar a decisão').click();
  }
  await p.locator('.parecer').waitFor();
}

// Joga uma missão avançada: abertura, lição, etapas, regra. Com errar = true, erra cada etapa antes de acertar.
export async function jogarAvancada(p, base, id, { errar = false, ok = () => {} } = {}) {
  const mi = A.missoes[id];
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  await botao(p, 'Ir para a bancada').click();
  for (const [k, ex] of mi.etapas.entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (errar && !['multipla', 'classificar', 'ordenar', 'raci'].includes(ex.tipo)) {
      await responder(p, ex, false);
      await botao(p, 'Verificar').click();
      ok(await p.locator('.retorno.nao').count() === 1 && (await p.locator('.retorno.nao').textContent()).length > 60, `${id} etapa ${k + 1}: a resposta errada é recusada com um motivo`);
      if (ex.tipo === 'controles') await p.locator('.foco-corpo .regras label').first().click();
      if (ex.tipo === 'roteiro') for (let i = 0; i < ex.itens.length; i++) await p.locator('.folhas select').nth(i).selectOption('0');
    }
    await responder(p, ex);
    await botao(p, 'Verificar').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 3000 }).catch(async () => { throw new Error(`${id} etapa ${k + 1} (${ex.tipo}): ${await p.locator('.retorno').textContent().catch(() => '')}`); });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}
