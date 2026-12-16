// Percorre o formulário de orçamento num DOM simulado (jsdom): etapas, erros, resumo e link do WhatsApp.
// Não mede layout; para isso existe o teste com navegador real em tests/e2e.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const html = readFileSync(new URL('../../orcamento/index.html', import.meta.url), 'utf8');

async function abrir(url = 'https://prinny2.github.io/orcamento/?utm_source=google&utm_medium=cpc&utm_campaign=teste') {
  const dom = new JSDOM(html, { url, pretendToBeVisual: true });
  const w = dom.window;
  Object.assign(globalThis, { window: w, document: w.document, location: w.location, sessionStorage: w.sessionStorage, FormData: w.FormData, CSS: { escape: (s) => s } });
  w.matchMedia = () => ({ matches: true });
  w.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.matchMedia = w.matchMedia;
  const v = Date.now() + Math.random();
  await import(`../../assets/js/site.js?${v}`);
  await import(`../../assets/js/orcamento.js?${v}`);
  return w.document;
}

const clicar = (d, sel) => d.querySelector(sel).dispatchEvent(new d.defaultView.MouseEvent('click', { bubbles: true }));
const visivel = (d) => [...d.querySelectorAll('[data-passo]')].filter((e) => !e.hidden).map((e) => e.dataset.passo);

test('não avança sem escolher o tipo e mostra o erro', async () => {
  const d = await abrir();
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['1']);
  assert.match(d.querySelector('[data-erro="tipo"]').textContent, /Escolha/);
});

test('fluxo completo gera resumo com origem e link do WhatsApp', async () => {
  const d = await abrir();
  d.querySelector('input[name="tipo"][value="site-catalogo"]').checked = true;
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['2']);
  d.getElementById('segmento').value = 'Loja ou comércio';
  d.getElementById('problema').value = 'Passo o dia mandando foto e preço no WhatsApp.';
  d.querySelector('input[name="ferramentas"][value="Instagram"]').checked = true;
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['3']);
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['4']);
  d.getElementById('nome').value = 'Ana';
  d.getElementById('whatsapp').value = '123';
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['4'], 'telefone inválido segura a etapa');
  assert.equal(d.getElementById('whatsapp').getAttribute('aria-invalid'), 'true');
  d.getElementById('whatsapp').value = '(91) 98888-7777';
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['5']);
  const texto = d.getElementById('resumo-texto').textContent;
  assert.match(texto, /Site-catálogo/);
  assert.match(texto, /Instagram/);
  assert.match(texto, /google \/ cpc \/ teste/);
  const href = d.getElementById('enviar-whatsapp').getAttribute('href');
  assert.ok(href.startsWith('https://wa.me/5591992875776?text='));
  assert.equal(decodeURIComponent(href.split('text=')[1]), texto);
  const eventos = d.defaultView.dataLayer.map((e) => e.event);
  assert.ok(eventos.includes('orcamento_iniciado') && eventos.includes('orcamento_resumo'));
});

test('tipo vindo do link do serviço já vem marcado', async () => {
  const d = await abrir('https://prinny2.github.io/orcamento/?tipo=atendimento-ia');
  assert.equal(d.querySelector('input[name="tipo"]:checked').value, 'atendimento-ia');
});

test('robô que preenche o campo isca não recebe link', async () => {
  const d = await abrir();
  d.querySelector('input[name="tipo"][value="nao-sei"]').checked = true;
  clicar(d, '[data-acao="avancar"]');
  d.getElementById('segmento').value = 'Outro';
  d.getElementById('problema').value = 'Preciso de um sistema de agendamento.';
  clicar(d, '[data-acao="avancar"]');
  clicar(d, '[data-acao="avancar"]');
  d.getElementById('nome').value = 'Bot';
  d.getElementById('whatsapp').value = '91988887777';
  d.getElementById('site_url').value = 'http://spam.example';
  clicar(d, '[data-acao="avancar"]');
  assert.deepEqual(visivel(d), ['1']);
  assert.equal(d.getElementById('enviar-whatsapp').getAttribute('href'), '#');
});
