// Uma tela auditada: axe-core (WCAG 2.0 a 2.2, A e AA, mais boas práticas), rolagem lateral e alvos de toque de 24 px.
// Usado por acessibilidade.mjs (curso) e avancado-acessibilidade.mjs (Casa-Forte e dossiê).
export function auditoria(AXE) {
  let problemas = 0;
  async function auditar(p, nome) {
    await p.waitForTimeout(250);
    await p.addScriptTag({ content: AXE });
    const r = await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
    const extra = await p.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`rolagem lateral (${document.documentElement.scrollWidth}px)`);
      document.querySelectorAll('a, button, select, textarea, summary, input:not(.visualmente-oculto), label.ficha, label.gaveta-op, label.regra, label.cz').forEach(el => {
        const q = el.getBoundingClientRect(), cs = getComputedStyle(el);
        if (!q.width || !q.height || cs.visibility === 'hidden' || el.closest('p, li.cap-tit, dd, .cert-verifique')) return;
        if (q.width < 24 || q.height < 24) out.push(`alvo pequeno (${Math.round(q.width)}×${Math.round(q.height)}): ${(el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 40)}`);
      });
      return out;
    });
    for (const v of r.violations) { problemas++; console.log(`✗ ${nome}: ${v.id} (${v.impact}) → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`); }
    for (const x of extra) { problemas++; console.log(`✗ ${nome}: ${x}`); }
    if (!r.violations.length && !extra.length) console.log(`✓ ${nome}`);
  }
  return { auditar, total: () => problemas };
}
