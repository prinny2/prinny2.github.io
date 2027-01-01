#!/usr/bin/env node
// Gera o site estático a partir de src/.
//   node scripts/build.mjs              → gera na raiz do repositório (o que o GitHub Pages serve)
//   node scripts/build.mjs --previa DIR → gera uma cópia navegável por arquivo, com links para index.html
//   node scripts/build.mjs --producao   → igual ao primeiro, mas falha se algum preço não estiver aprovado
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { todasAsPaginas, renderizar } from '../src/paginas.mjs';
import { site, tudoAprovado } from '../src/templates/layout.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const iPrevia = args.indexOf('--previa');
const previa = iPrevia >= 0;
const producao = args.includes('--producao');
const saida = previa ? join(raiz, args[iPrevia + 1] || '_previa') : raiz;

if (producao && !tudoAprovado()) {
  console.error('Build de produção bloqueado: há preços com "aprovado": false em src/config/servicos.json.');
  process.exit(1);
}

if (previa) {
  rmSync(saida, { recursive: true, force: true });
  mkdirSync(saida, { recursive: true });
  cpSync(join(raiz, 'assets'), join(saida, 'assets'), { recursive: true });
}

const paginas = todasAsPaginas();
const gerados = [];
for (const [caminho, fn] of paginas) {
  const html = renderizar(caminho, fn, { previa });
  const arquivo = caminho.endsWith('.html') ? join(saida, caminho) : join(saida, caminho, 'index.html');
  mkdirSync(dirname(arquivo), { recursive: true });
  writeFileSync(arquivo, html);
  gerados.push(caminho);
}

if (!previa) {
  const hoje = new Date().toISOString().slice(0, 10);
  const urls = gerados.filter((c) => !c.endsWith('.html')).concat(['/en/']);
  const portfolio = [
    '/case-studies.html', '/genai.html', '/lab.html', '/panorama.html', '/panorama-native.html', '/scenario.html',
    '/demos/answer-check/', '/demos/clinic-replies/', '/demos/lead-routing/', '/demos/lead-scoring/',
    '/demos/note-check/', '/demos/reply-review/', '/demos/source-audit/', '/demos/threshold-lab/',
    '/demos/tool-review/', '/demos/webhook-replay/', '/statement-check/'
  ];
  writeFileSync(
    join(saida, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${site.baseUrl}${u}</loc><lastmod>${hoje}</lastmod></url>`)
      .concat(portfolio.map((u) => `  <url><loc>${site.baseUrl}${u}</loc></url>`))
      .join('\n')}\n</urlset>\n`
  );
  writeFileSync(join(saida, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /scripts/\nDisallow: /tests/\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
}

console.log(`${gerados.length} páginas geradas em ${saida}${tudoAprovado() ? '' : ' (com aviso de prévia: preços ainda não aprovados)'}`);
if (!existsSync(join(raiz, 'assets/css/site.css'))) console.warn('Aviso: assets/css/site.css não encontrado.');
