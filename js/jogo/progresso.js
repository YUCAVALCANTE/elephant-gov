// Elephant.gov: regras de liberação e de domínio, num lugar só (a estante, o sumário e a missão usam as mesmas).
import * as E from './estado.js';

export const feita = id => !!E.registro(id)?.concluida;
const passou = id => feita(id) || !!E.registro(id)?.pulada;
// As missões abrem em ordem; o teste "Já sei um pouco" libera um ato inteiro.
export function liberada(C, id) {
  if (E.ehAvancada(id)) return avancadaAberta(C, C.avancado?.missoes[id]);
  const i = C.ordem.indexOf(id);
  return i <= 0 || passou(C.ordem[i - 1]) || passou(id);
}
// Nível avançado: cada missão abre com o mundo ligado a ela (concluído ou liberado pelo teste), em qualquer ordem;
// quem terminou o curso encontra tudo aberto. Nada do curso depende daqui.
export const cursoFeito = C => C.ordem.every(feita);
export const avancadaAberta = (C, mi) => !!mi && (cursoFeito(C) || feita(mi.id) || C.mundos[mi.mundo - 1].missoes.every(passou));
export const avancadasFeitas = C => (C.avancado?.ordem || []).filter(feita).length;
export const fonte = (C, id) => C.missoes[id] || C.avancado?.missoes[id];
export function situacao(C, id) {
  const m = E.registro(id);
  if (m?.concluida) return 'concluida';
  if (m && (m.passo > 0 || Object.keys(m.dossie?.respostas || {}).length || Object.keys(m.etapas || {}).length)) return 'emAndamento';
  if (m?.pulada) return 'pulada';
  return liberada(C, id) ? 'nova' : 'travada';
}
export const mundoLiberado = (C, mundo) => liberada(C, mundo.missoes[0]);
export const feitasNoMundo = mundo => mundo.missoes.filter(feita).length;
export function proximaMissao(C) {
  const ult = E.estado().ultima;
  if (ult && C.missoes[ult] && !feita(ult) && (E.estado().missoes[ult]?.passo || 0) > 0) return ult;
  return C.ordem.find(id => !feita(id) && liberada(C, id)) || null;
}
// Domínio: 1 Reconhecer (usou o raciocínio pronto), 2 Aplicar (sozinho nas etapas), 3 Transferir (e o caso novo sem ajuda)
export function dominio(C, id) {
  const m = E.registro(id), mi = fonte(C, id);
  if (!m?.concluida) return 0;
  if (id === C.avancado?.dossie) return 3; // o dossiê não tem dica: aprovado é transferir
  const etapas = mi.etapas.map((_, i) => m.etapas[i]);
  if (etapas.some(e => !e || e.demo)) return 1;
  if (E.ehAvancada(id)) return etapas.at(-1).pista > 0 ? 2 : 3; // a última etapa é a construção
  if (!m.transf || m.transf.demo || m.transf.pista > 0 || [...etapas, m.transf].reduce((s, e) => s + (e.erro || 0), 0) > 1) return 2;
  return 3;
}
export const totalFeitas = C => C.ordem.filter(feita).length;
