// As cinco demonstrações montam e respondem a interação (jsdom).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const html = readFileSync(new URL('../../demonstracoes/index.html', import.meta.url), 'utf8');
const dom = new JSDOM(html, { url: 'https://prinny2.github.io/demonstracoes/', pretendToBeVisual: true });
const w = dom.window; const d = w.document;
w.matchMedia = () => ({ matches: true });
Object.assign(globalThis, { window: w, document: d, location: w.location, sessionStorage: w.sessionStorage, matchMedia: w.matchMedia });
await import('../../assets/js/site.js');
await import('../../assets/js/demos.js');
const palco = (id) => d.querySelector(`[data-demo="${id}"]`);
const clique = (el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));

test('as cinco demonstrações montam', () => {
  for (const id of ['catalogo', 'atendimento', 'qualificacao', 'painel', 'fluxo']) {
    assert.ok(!/precisa de JavaScript/.test(palco(id).textContent), `${id} não montou`);
  }
});

test('catálogo soma itens e monta a mensagem', () => {
  const p = palco('catalogo');
  clique(p.querySelector('[data-mais="1"]'));
  clique(p.querySelector('[data-mais="1"]'));
  assert.match(p.querySelector('[data-saida]').textContent, /2x Torta de limão/);
  assert.match(p.querySelector('[data-total]').textContent, /144,00/);
});

test('checagem de segurança bloqueia promessa de resultado', () => {
  const p = palco('atendimento');
  assert.match(p.querySelector('[data-checagem]').textContent, /Bloqueada/);
  const i = p.querySelector('#at-texto'); i.value = 'Posso te explicar como funciona a avaliação?';
  i.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.match(p.querySelector('[data-checagem]').textContent, /Nenhum termo proibido/);
});

test('qualificação mostra decisão e motivos', () => {
  const p = palco('qualificacao');
  assert.match(p.querySelector('[data-resultado]').textContent, /Aceitar/);
  clique(p.querySelector('[data-exemplo="ruim"]'));
  assert.match(p.querySelector('[data-resultado]').textContent, /Descartar/);
});

test('painel recalcula ao trocar o período', () => {
  const p = palco('painel');
  const antes = p.querySelector('.kpis').textContent;
  p.querySelector('#p-per').value = '90';
  p.querySelector('#p-per').dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.notEqual(p.querySelector('.kpis').textContent, antes);
});

test('fluxo para com segurança quando a planilha falha', async () => {
  const p = palco('fluxo');
  p.querySelector('[data-falha]').checked = true;
  clique(p.querySelector('[data-rodar]'));
  for (let i = 0; i < 20 && !/parado/.test(p.querySelector('[data-estado]').textContent); i++) await new Promise((r) => setTimeout(r, 5));
  assert.match(p.querySelector('[data-estado]').textContent, /parado com segurança/);
  assert.equal(p.querySelectorAll('.etapas-fluxo li.feito').length, 2);
});

test('idioma acompanha os links entre portfólio e demonstrações', () => {
  const script = readFileSync(new URL('../../assets/site.js', import.meta.url), 'utf8');
  for (const [file, path, target] of [
    ['../../en/index.html', '/en/', '../demos/clinic-replies/'],
    ['../../demos/clinic-replies/index.html', '/demos/clinic-replies/', '/en/'],
    ['../../demos/lead-scoring/index.html', '/demos/lead-scoring/', '/en/']
  ]) {
    const page = new JSDOM(readFileSync(new URL(file, import.meta.url), 'utf8'), {
      url: `https://prinny2.github.io${path}`, runScripts: 'outside-only'
    });
    page.window.eval(script);
    page.window.document.querySelector('[data-language="pt"]').click();
    const link = page.window.document.querySelector(`a[href^="${target}"]`);
    assert.equal(new URL(link.href).searchParams.get('lang'), 'pt', path);
    page.window.document.querySelector('[data-language="en"]').click();
    assert.equal(new URL(link.href).searchParams.get('lang'), 'en', path);
    page.window.close();
  }
});

test('portfólio atualizado abre links internos e responde ao mapa', () => {
  const html = readFileSync(new URL('../../en/index.html', import.meta.url), 'utf8');
  const page = new JSDOM(html, { url: 'https://prinny2.github.io/en/#demos', runScripts: 'outside-only' });
  page.window.HTMLElement.prototype.scrollIntoView = () => {};
  page.window.eval(readFileSync(new URL('../../assets/site.js', import.meta.url), 'utf8'));
  page.window.eval(readFileSync(new URL('../../assets/home.js', import.meta.url), 'utf8'));
  assert.equal(page.window.document.querySelector('#more-box').open, true);
  page.window.document.querySelector('[data-name="Bahia"]').click();
  assert.equal(page.window.document.querySelector('#st-value').textContent, '154');
  assert.equal(page.window.document.querySelector('#st-name').textContent, 'Bahia');
  page.window.close();
});
