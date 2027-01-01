// Confere o site gerado: SEO, links internos, dados estruturados e regras do conteúdo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { todasAsPaginas, renderizar } from '../../src/paginas.mjs';
import { catalogo } from '../../src/templates/layout.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '../..');
const paginas = todasAsPaginas().map(([c, f]) => [c, renderizar(c, f)]);
const conteudo = paginas.filter(([c]) => c !== '/404.html');
const tag = (html, re) => (html.match(re) || [])[1];

test('as páginas pedidas no briefing existem', () => {
  const caminhos = paginas.map(([c]) => c);
  for (const c of ['/', '/servicos/', '/projetos/', '/demonstracoes/', '/sobre/', '/como-contratar/', '/perguntas-frequentes/', '/orcamento/', '/contato/',
    '/sites-para-restaurantes/', '/sites-para-lojas/', '/sites-institucionais/', '/ia-para-clinicas/', '/automacao-empresarial/', '/sistemas-personalizados/', '/desenvolvedor-belem/']) {
    assert.ok(caminhos.includes(c), `falta ${c}`);
  }
});

test('cada página tem título, descrição, canônica e um só h1', () => {
  const titulos = new Set(); const descricoes = new Set();
  for (const [c, h] of conteudo) {
    const t = tag(h, /<title>([^<]+)<\/title>/); const d = tag(h, /<meta name="description" content="([^"]+)"/);
    assert.ok(t && t.length <= 90, `${c}: título ausente ou longo (${t?.length})`);
    assert.ok(d && d.length >= 70 && d.length <= 200, `${c}: descrição com ${d?.length} caracteres`);
    assert.ok(h.includes(`<link rel="canonical" href="https://prinny2.github.io${c}">`), `${c}: canônica`);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${c}: precisa de exatamente um h1`);
    assert.ok(h.includes('og:image'), `${c}: Open Graph`);
    assert.ok(!titulos.has(t), `${c}: título repetido`); titulos.add(t);
    assert.ok(!descricoes.has(d), `${c}: descrição repetida`); descricoes.add(d);
  }
});

test('toda página menciona resonanza.com.br', () => {
  for (const [c, h] of paginas) assert.ok(h.includes('https://resonanza.com.br'), `${c} sem resonanza.com.br`);
});

test('nenhum valor quebrado no HTML', () => {
  for (const [c, h] of paginas) assert.ok(!/undefined|NaN|\[object Object\]|R\$ null/.test(h), `${c} tem valor quebrado`);
});

test('dados estruturados são JSON válido', () => {
  for (const [c, h] of paginas) {
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(m[1]), c);
  }
});

test('imagens têm texto alternativo e dimensões', () => {
  for (const [c, h] of paginas) {
    for (const m of h.matchAll(/<img\b[^>]*>/g)) {
      assert.match(m[0], /alt="[^"]+"/, `${c}: imagem sem alt`);
      assert.match(m[0], /width="\d+" height="\d+"/, `${c}: imagem sem dimensões`);
    }
  }
});

test('links internos apontam para arquivos que existem', () => {
  for (const [c, h] of conteudo) {
    const pasta = join(raiz, c);
    for (const m of h.matchAll(/(?:href|src)="([^"#?]+)/g)) {
      const alvo = m[1];
      if (/^(https?:|mailto:|tel:|data:)/.test(alvo)) continue;
      let arq = normalize(join(pasta, alvo));
      if (alvo.endsWith('/') || alvo === './') arq = join(arq, 'index.html');
      assert.ok(existsSync(arq), `${c}: link quebrado ${alvo}`);
    }
  }
});

test('preços vêm só da configuração', () => {
  const precos = catalogo.servicos.filter((s) => s.preco != null).map((s) => s.preco);
  const html = readFileSync(join(raiz, 'servicos/index.html'), 'utf8');
  for (const p of precos) assert.ok(html.includes('R$ ' + p.toLocaleString('pt-BR')), `preço ${p} ausente em /servicos/`);
  for (const arq of ['src/paginas.mjs', 'src/content/paginas.mjs', 'src/content/projetos.mjs']) {
    const fonte = readFileSync(join(raiz, arq), 'utf8');
    for (const p of precos) assert.ok(!fonte.includes(`R$ ${p.toLocaleString('pt-BR')}`), `${arq} tem o preço ${p} escrito à mão`);
  }
});

test('enquanto houver preço não aprovado, a prévia avisa', () => {
  const pendente = catalogo.servicos.some((s) => !s.aprovado);
  for (const [c, h] of paginas) assert.equal(h.includes('aviso-previa'), pendente, c);
});

test('sitemap lista as páginas e o robots aponta para ele', () => {
  const sm = readFileSync(join(raiz, 'sitemap.xml'), 'utf8');
  for (const [c] of conteudo) assert.ok(sm.includes(`<loc>https://prinny2.github.io${c}</loc>`), `sitemap sem ${c}`);
  for (const c of ['/en/', '/case-studies.html', '/genai.html', '/lab.html', '/panorama.html',
    '/panorama-native.html', '/scenario.html', '/demos/answer-check/', '/demos/clinic-replies/',
    '/demos/lead-routing/', '/demos/lead-scoring/', '/demos/note-check/', '/demos/reply-review/',
    '/demos/source-audit/', '/demos/threshold-lab/', '/demos/tool-review/', '/demos/webhook-replay/',
    '/statement-check/']) {
    assert.ok(sm.includes(`<loc>https://prinny2.github.io${c}</loc>`), `sitemap sem ${c}`);
  }
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(urls).size, urls.length, 'sitemap contém URLs repetidas');
  assert.ok(readFileSync(join(raiz, 'robots.txt'), 'utf8').includes('Sitemap: https://prinny2.github.io/sitemap.xml'));
});

test('o site gerado na raiz está em dia com o código', () => {
  for (const [c, h] of paginas) {
    const arq = c.endsWith('.html') ? join(raiz, c) : join(raiz, c, 'index.html');
    assert.equal(readFileSync(arq, 'utf8'), h, `${c} desatualizado: rode npm run build`);
  }
});

test('o portfólio em inglês e os PDFs continuam nos mesmos endereços', () => {
  for (const f of ['en/index.html', 'case-studies.html', 'case-studies.pdf', 'vinicius-freire-resume.pdf', 'lb.jpg', 'rz.jpg', 'photo.jpg']) assert.ok(existsSync(join(raiz, f)), f);
});

test('o portfólio atualizado funciona em /en/', () => {
  const html = readFileSync(join(raiz, 'en/index.html'), 'utf8');
  assert.equal(tag(html, /<link rel="canonical" href="([^"]+)">/), 'https://prinny2.github.io/en/');
  assert.ok(html.includes('SIAGAS water points with pH or conductivity on record'));
  assert.ok(html.includes('Orquestra'));
  assert.ok(html.includes('../demos/lead-routing/'));
  for (const match of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    for (const entry of match[1].split(',')) {
      const alvo = entry.trim().split(/\s+/)[0];
      if (/^(https?:|mailto:|tel:|data:|#)/.test(alvo)) continue;
      const url = new URL(alvo, 'https://prinny2.github.io/en/');
      const arq = join(raiz, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(arq), `portfólio: recurso ausente ${alvo}`);
      if (url.hash) assert.ok(readFileSync(arq, 'utf8').includes(`id="${url.hash.slice(1)}"`), `portfólio: seção ausente ${alvo}`);
    }
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${match[1]}"`), `portfólio: seção ausente ${match[1]}`);
  }
});

test('páginas e demos do portfólio retornam para /en/', () => {
  for (const f of ['genai.html', 'lab.html', 'case-studies.html']) {
    assert.ok(readFileSync(join(raiz, f), 'utf8').includes('href="en/'), `${f}: volta ao portfólio`);
  }
  for (const demo of ['answer-check', 'clinic-replies', 'lead-routing', 'lead-scoring', 'note-check',
    'reply-review', 'source-audit', 'threshold-lab', 'tool-review', 'webhook-replay']) {
    assert.ok(readFileSync(join(raiz, 'demos', demo, 'index.html'), 'utf8').includes('href="/en/"'), `${demo}: volta ao portfólio`);
  }
});
