// Elephant.gov: o nome dos mundos. Em português, o nome traduzido vem em destaque e o original em inglês, pequeno, ao lado.
import { L } from './i18n.js';
import { h } from './ui.js';

export const EM_PORTUGUES = {
  'Trust': 'Confiança',
  'Inventory': 'Inventário',
  'Metadata': 'Metadados',
  'Ownership': 'Donos',
  'Quality': 'Qualidade',
  'Master': 'Mestres',
  'Lineage': 'Linhagem',
  'Privacy': 'Privacidade',
  'Access': 'Acesso',
  'AI': 'IA',
  'Controls': 'Controles',
  'Council': 'Comitê',
};
export const nomeCurto = nome => L(EM_PORTUGUES[nome] || nome, nome);

/** O nome para títulos: traduzido, com o original pequeno ao lado quando os dois são diferentes. */
export function nomeDoMundo(nome) {
  const curto = nomeCurto(nome);
  return h('span', { class: 'nome-mundo' }, curto, curto === nome ? null : h('small', { class: 'nome-en', lang: 'en' }, ` ${nome}`));
}
