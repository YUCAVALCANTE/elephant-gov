// Elephant.gov: a Casa-Forte, embaixo do Arquivo Atlas. É a casa do nível avançado: seis estações e catorze missões,
// fora do percurso, do certificado e dos selos do curso. Aqui ficam a entrada no início, a tela do lugar e o selo próprio.
import { nomeCurto } from './nomes.js';
import { t, tx, L } from './i18n.js';
import { h, rico, limpar } from './ui.js';
import { icone } from './icones.js';
import { situacao, avancadaAberta, avancadasFeitas, cursoFeito, dominio, feita } from './progresso.js';

const endereco = (C, id) => id === C.avancado.dossie ? '#/dossie' : `#/missao/${id}`;
const daEstacao = (C, e) => C.avancado.ordem.filter(id => C.avancado.missoes[id].estacao === e.id);
const abertas = C => C.avancado.ordem.filter(id => avancadaAberta(C, C.avancado.missoes[id]));

// O que falta para abrir: quantas missões do mundo ligado ainda não foram feitas
function falta(C, mi) {
  const m = C.mundos[mi.mundo - 1], n = m.missoes.filter(id => !feita(id)).length;
  return L(`Abre com o mundo ${m.numero}, ${nomeCurto(m.nome)}: ${n === 1 ? 'falta 1 missão' : `faltam ${n} missões`}`, `Opens with world ${m.numero}, ${m.nome}: ${n === 1 ? '1 mission left' : `${n} missions left`}`);
}

// ---------- entrada, no pé da estante do início ----------
export function entradaCasaForte(C) {
  if (!C.avancado) return null;
  const n = abertas(C).length, f = avancadasFeitas(C), total = C.avancado.ordem.length;
  const primeira = C.avancado.ordem.map(id => C.avancado.missoes[id]).sort((a, b) => a.mundo - b.mundo)[0];
  return h('section', { class: 'alcapao', 'aria-labelledby': 'cf-ent' },
    h('div', { class: 'alcapao-vao' }, h('img', { src: 'img/casa-forte.webp', alt: '', width: 1440, height: 1120, loading: 'lazy' })),
    h('div', { class: 'alcapao-placa' },
      h('p', { class: 'kicker' }, L('Embaixo do Arquivo · nível avançado', 'Beneath the Archive · advanced level')),
      h('h2', { id: 'cf-ent' }, L('A Casa-Forte', 'The Strongroom')),
      h('p', {}, L('Catorze trabalhos de verdade: escrever regras e contratos, medir risco e viés, responder a um vazamento e montar um dossiê com dados sorteados para você. É um extra: o curso e o certificado não dependem dele.', 'Fourteen real pieces of work: writing rules and contracts, measuring risk and bias, answering a leak and building a dossier from data drawn just for you. It\'s an extra: the course and the certificate don\'t depend on it.')),
      h('div', { class: 'alcapao-pe' }, h('p', { class: 'alcapao-sit' }, f ? L(`${f} de ${total} feitas · ${n} abertas`, `${f} of ${total} done · ${n} open`) : n ? L(`${n} de ${total} já estão abertas para você`, `${n} of ${total} are already open for you`) : L(`Ainda fechada. ${falta(C, primeira)}.`, `Still closed. ${falta(C, primeira)}.`)),
      h('a', { class: 'btn ouro', href: '#/casa-forte' }, n ? L('Descer à Casa-Forte', 'Go down to the Strongroom') : L('Olhar lá dentro', 'Take a look inside')))));
}
// lembrete curto na ficha de entrada, só quando há missão avançada aberta e ainda não feita
export function recadoCasaForte(C) {
  if (!C.avancado) return null;
  const n = abertas(C).filter(id => !feita(id)).length;
  return n ? h('p', { class: 'small' }, L(`A Casa-Forte tem ${n} ${n === 1 ? 'missão avançada aberta' : 'missões avançadas abertas'} para você. `, `The Strongroom has ${n} advanced ${n === 1 ? 'mission' : 'missions'} open for you. `), h('a', { href: '#/casa-forte' }, L('Descer', 'Go down'))) : null;
}

// da missão do curso para a avançada que continua o assunto: a etapa salva não muda, só o fim ganha o caminho
const PONTES = { m08c: ['av-unico', () => L('Total por grupo só protege quando nenhum grupo é pequeno demais. Na Casa-Forte você mede isso, com o k-anonimato.', 'A total per group only protects people when no group is too small. In the Strongroom you measure that, with k-anonymity.')] };
export function ponteAvancada(C, id) {
  const mi = C.avancado?.missoes[PONTES[id]?.[0]];
  if (!mi) return null;
  return h('p', { class: 'ponte-av' }, PONTES[id][1](), ' ', avancadaAberta(C, mi) ? h('a', { href: endereco(C, mi.id) }, L(`Fazer “${tx(mi.titulo)}”`, `Play “${tx(mi.titulo)}”`)) : falta(C, mi) + '.');
}

// ---------- o selo próprio, contado à parte dos selos do curso ----------
export function seloAvancado(C) {
  if (!C.avancado) return null;
  const a = avancadasFeitas(C), b = C.avancado.ordem.length, ganho = a >= b;
  return h('section', { class: 'selo-avancado', 'aria-labelledby': 'sa-t' },
    h('span', { class: `selo${ganho ? ' ganho' : ''}`, 'aria-hidden': 'true' }, icone('escudo')),
    h('div', {}, h('h2', { id: 'sa-t' }, L('Nível avançado', 'Advanced level')),
      h('p', {}, L('O selo da Casa-Forte. Conta à parte: não entra no total de selos do curso nem no certificado.', 'The Strongroom\'s seal. It counts separately: it isn\'t part of the course\'s seals or the certificate.')),
      h('p', { class: 'selo-prog' }, ganho ? L('Ganho', 'Earned') : L(`${a}/${b} missões avançadas`, `${a}/${b} advanced missions`))));
}

// ---------- diário ----------
export function diarioAvancado(C) {
  const feitas = (C.avancado?.ordem || []).filter(feita);
  return feitas.length ? h('section', {}, h('h2', {}, L('Casa-Forte · nível avançado', 'Strongroom · advanced level')),
    h('ul', {}, feitas.map(id => h('li', {}, h('b', {}, tx(C.avancado.missoes[id].titulo)), rico(C.avancado.missoes[id].regra, 'span'))))) : null;
}

// ---------- o lugar ----------
export function telaCasaForte(C, raiz, rodape) {
  if (!C.avancado) { location.hash = '#/'; return; }
  const A = C.avancado, total = A.ordem.length, f = avancadasFeitas(C), n = abertas(C).length;
  const irPara = id => ev => { ev.preventDefault(); const alvo = document.getElementById(`ala-${id}`); alvo.scrollIntoView({ behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth', block: 'start' }); alvo.querySelector('h2').focus({ preventScroll: true }); };
  const placas = h('nav', { class: 'cf-placas', 'aria-label': L('Estações da Casa-Forte', 'Strongroom stations') }, A.estacoes.map(e => {
    const ids = daEstacao(C, e), q = ids.filter(feita).length;
    return h('a', { class: `cf-placa em-${e.id}`, href: '#/casa-forte', onclick: irPara(e.id) }, h('b', {}, tx(e.nome)), h('small', {}, L(`${q} de ${ids.length}`, `${q} of ${ids.length}`)), h('span', { class: 'visualmente-oculto' }, L(' feitas', ' done')));
  }));
  limpar(raiz).append(h('div', { class: 'casa-forte' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', L('Subir ao Arquivo', 'Back up to the Archive')),
    h('div', { class: 'cf-lugar' },
      h('img', { class: 'cf-cena', src: 'img/casa-forte.webp', width: 1440, height: 1120, alt: L('A Casa-Forte em corte, com paredes de pedra: em cima, a bancada de prova com a lupa e, do outro lado, o autômato de latão no gabinete com o Rafa ao lado; no vão, um sino com a corda que a Elephant segura com a tromba; embaixo, a porta redonda do cofre, a balança com pesos e um cadeado, e a mesa do dossiê com a Dra. Celeste.', 'The Strongroom in cutaway, with stone walls: upstairs, the assay bench with its magnifier and, across the shaft, the brass automaton in its cabinet with Rafa beside it; in the shaft, a bell whose rope Elephant holds with her trunk; downstairs, the round vault door, the scales with weights and a padlock, and the dossier table with Dr Celeste.') }),
      placas),
    h('header', { class: 'cf-cartaz' }, h('p', { class: 'kicker' }, L('Nível avançado', 'Advanced level')), h('h1', { tabindex: '-1' }, L('A Casa-Forte', 'The Strongroom')),
      h('p', { class: 'lead' }, L('Aqui se trabalha com o que o Arquivo guarda de mais delicado. Cada missão traz uma empresa, seus dados e um exemplo resolvido; a última etapa é toda sua para construir. Faça na ordem que quiser.', 'This is where the Archive\'s most delicate material is worked on. Each mission brings a company, its data and a worked example; the last step is all yours to build. Take them in any order.')),
      h('p', { class: 'cf-conta' }, L(`${f} de ${total} feitas · ${n} ${n === 1 ? 'aberta' : 'abertas'}`, `${f} of ${total} done · ${n} open`), ' · ', L('não conta para o certificado', 'doesn\'t count towards the certificate'))),
    A.estacoes.map((e, i) => h('section', { class: `ala ala-${i % 2 ? 'dir' : 'esq'}`, id: `ala-${e.id}`, 'aria-labelledby': `ala-t-${e.id}` },
      h('img', { class: 'ala-nicho', src: `img/cf-${e.id}.webp`, alt: '', width: 760, height: 620, loading: 'lazy' }),
      h('div', { class: 'ala-parede' },
        h('h2', { id: `ala-t-${e.id}`, tabindex: '-1' }, tx(e.nome)), h('p', { class: 'ala-sobre' }, tx(e.sobre)),
        h('ul', { class: 'etiquetas' }, daEstacao(C, e).map(id => {
          const mi = A.missoes[id], sit = situacao(C, id), d = dominio(C, id), m = C.mundos[mi.mundo - 1];
          const rot = t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar');
          return h('li', { class: `etiqueta ${sit}` },
            h('div', { class: 'etq-tx' }, h('h3', {}, tx(mi.titulo)), h('p', { class: 'etq-faz' }, tx(mi.resumo)),
              h('p', { class: 'etq-sit' }, sit === 'travada' ? falta(C, mi) : `${L(`Mundo ${m.numero}`, `World ${m.numero}`)} · ${t(sit)}${d ? ` · ${t(`nivel${d}`)}` : ''}`)),
            sit === 'travada' ? null : h('a', { class: `btn ${sit === 'concluida' ? 'couro' : 'ouro'} mini`, href: endereco(C, id), 'aria-label': `${rot}: ${tx(mi.titulo)}` }, rot));
        }))))),
    seloAvancado(C),
    cursoFeito(C) ? null : h('p', { class: 'small cf-nota' }, L('Cada missão avançada abre quando o mundo ligado a ela termina. Quem conclui as 36 missões do curso encontra tudo aberto.', 'Each advanced mission opens when its linked world is finished. Whoever completes the course\'s 36 missions finds everything open.')),
    rodape()));
  raiz.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0);
}
