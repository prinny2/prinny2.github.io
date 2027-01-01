// Auditoria automática com axe-core em todas as páginas geradas (jsdom).
// Contraste de cor precisa de navegador real: fica no teste E2E e no cálculo em docs/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { todasAsPaginas } from '../../src/paginas.mjs';

const axeFonte = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const raiz = new URL('../../', import.meta.url);

for (const [caminho] of todasAsPaginas()) {
  test(`axe: ${caminho}`, async () => {
    const arq = caminho.endsWith('.html') ? caminho.slice(1) : caminho.slice(1) + 'index.html';
    const dom = new JSDOM(readFileSync(new URL(arq, raiz), 'utf8'), { url: 'https://prinny2.github.io' + caminho, runScripts: 'outside-only', pretendToBeVisual: true });
    dom.window.eval(axeFonte);
    const r = await dom.window.axe.run(dom.window.document, { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] });
    const graves = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    const lista = Array.from(graves, (v) => `${v.id} (${v.impact}): ${v.nodes.length}x ${v.nodes[0]?.target}`);
    assert.equal(lista.length, 0, lista.join("\n"));
  });
}
