// Moldura comum: <head>, cabeçalho, rodapé e utilitários de texto, preço e link.
import { readFileSync } from 'node:fs';

const raiz = new URL('../../', import.meta.url);
export const site = JSON.parse(readFileSync(new URL('src/config/site.json', raiz)));
export const catalogo = JSON.parse(readFileSync(new URL('src/config/servicos.json', raiz)));

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const brl = (v) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

export const servico = (id) => {
  const s = catalogo.servicos.find((x) => x.id === id);
  if (!s) throw new Error(`Serviço desconhecido: ${id}`);
  return s;
};

export const precoTexto = (s) => (s.preco == null ? 'Sob consulta' : `a partir de ${brl(s.preco)}`);
export const precoCurto = (s) => (s.preco == null ? 'Sob consulta' : brl(s.preco));
export const pagamentoTexto = (s) => (s.pagamento === 'maior' ? catalogo.condicoesPadrao.pagamentoProjetosMaiores : catalogo.condicoesPadrao.pagamento);
export const recorrente = (id) => (id ? catalogo.recorrentes[id] : null);

export const tudoAprovado = () =>
  catalogo.servicos.every((s) => s.aprovado) && Object.values(catalogo.recorrentes).every((r) => r.aprovado);

// Contexto de link: cada página sabe a sua profundidade.
export function criarLinks(caminho, { previa = false, absoluto = false } = {}) {
  const prof = caminho === '/' ? 0 : caminho.split('/').filter(Boolean).length;
  const base = prof ? '../'.repeat(prof) : './';
  return {
    caminho,
    a: (destino) => {
      if (/^(https?:|mailto:|tel:|#)/.test(destino)) return destino;
      if (absoluto) return destino;
      const [p, hash = ''] = destino.split('#');
      let rel = base + p.replace(/^\//, '');
      if (previa && (rel.endsWith('/') || rel === base)) rel += 'index.html';
      if (rel === './') rel = previa ? './index.html' : './';
      return rel + (hash ? '#' + hash : '');
    },
    ativo: (destino) => (caminho === destino || (destino !== '/' && caminho.startsWith(destino)) ? ' aria-current="page"' : '')
  };
}

const menu = [
  ['/servicos/', 'Serviços'],
  ['/projetos/', 'Projetos'],
  ['/demonstracoes/', 'Demonstrações'],
  ['/como-contratar/', 'Como contratar'],
  ['/sobre/', 'Sobre']
];

export const wa = (texto = 'Olá, Vinícius! Vim pelo seu site.') => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(texto)}`;

export function pagina({ caminho, titulo, descricao, conteudo, l, schema = [], scripts = [], previa = false, migalhas = null, semCtaFixo = false }) {
  const url = site.baseUrl + caminho;
  const tituloCompleto = caminho === '/' ? titulo : `${titulo} · ${site.nome}`;
  const json = [schemaBase(), ...schema, migalhas ? schemaMigalhas(migalhas) : null].filter(Boolean);
  const aviso = !tudoAprovado()
    ? `<div class="aviso-previa" role="note">Prévia: preços e textos aguardando aprovação. Esta versão ainda não está publicada.</div>`
    : '';
  return `<!DOCTYPE html>
<html lang="pt-BR" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(tituloCompleto)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(site.nome)}">
<meta property="og:title" content="${esc(tituloCompleto)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(site.baseUrl + site.imagemCompartilhamento)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="${l.a('/assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${l.a('/assets/fonts/geist.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${l.a('/assets/css/site.css')}">
${json.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  ${aviso}
  <div class="grade topo-linha">
    <a class="marca" href="${l.a('/')}"${caminho === '/' ? ' aria-current="page"' : ''}><span class="marca-nome">Vinícius Freire</span><span class="marca-sub">Software e automação · Belém</span></a>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav id="menu" class="menu" aria-label="Principal">
      <ul>${menu.map(([h, t]) => `<li><a href="${l.a(h)}"${l.ativo(h)}>${t}</a></li>`).join('')}</ul>
      <a class="botao botao-acao" href="${l.a('/orcamento/')}" data-evento="cta_orcamento" data-local="menu">Pedir orçamento</a>
    </nav>
  </div>
</header>
<main id="conteudo">
${migalhas ? migalhasHtml(migalhas, l) : ''}
${conteudo}
</main>
${rodape(l, semCtaFixo)}
<script type="module" src="${l.a('/assets/js/site.js')}"></script>
${scripts.map((s) => `<script type="module" src="${l.a(s)}"></script>`).join('\n')}
</body>
</html>
`;
}

function migalhasHtml(itens, l) {
  return `<nav class="grade migalhas" aria-label="Você está em"><ol>${itens
    .map(([h, t], i) => (i === itens.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${l.a(h)}">${esc(t)}</a></li>`))
    .join('')}</ol></nav>`;
}

function rodape(l, semCtaFixo = false) {
  const seo = [
    ['/sites-para-restaurantes/', 'Sites para restaurantes'],
    ['/sites-para-lojas/', 'Sites para lojas'],
    ['/sites-institucionais/', 'Sites institucionais'],
    ['/ia-para-clinicas/', 'IA para clínicas'],
    ['/automacao-empresarial/', 'Automação empresarial'],
    ['/sistemas-personalizados/', 'Sistemas personalizados'],
    ['/desenvolvedor-belem/', 'Desenvolvedor em Belém']
  ];
  return `<footer class="rodape">
  <div class="grade rodape-grade">
    <div class="rodape-chamada">
      <p class="rodape-titulo">Tem um processo que dá para resolver com tecnologia?</p>
      <div class="acoes">
        <a class="botao botao-acao" href="${l.a('/orcamento/')}" data-evento="cta_orcamento" data-local="rodape">Pedir orçamento</a>
        <a class="botao botao-contorno-claro" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="rodape">Falar no WhatsApp</a>
      </div>
    </div>
    <div>
      <p class="rodape-rotulo">Soluções</p>
      <ul>${seo.map(([h, t]) => `<li><a href="${l.a(h)}">${t}</a></li>`).join('')}</ul>
    </div>
    <div>
      <p class="rodape-rotulo">Site</p>
      <ul>
        ${menu.map(([h, t]) => `<li><a href="${l.a(h)}">${t}</a></li>`).join('')}
        <li><a href="${l.a('/perguntas-frequentes/')}">Perguntas frequentes</a></li>
        <li><a href="${l.a('/contato/')}">Contato</a></li>
        <li><a href="${l.a('/en/')}" hreflang="en" lang="en">Portfolio in English</a></li>
      </ul>
    </div>
    <div>
      <p class="rodape-rotulo">Contato</p>
      <ul>
        <li><a href="${esc(wa())}" target="_blank" rel="noopener">WhatsApp ${esc(site.whatsappExibicao)}</a></li>
        <li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
        <li><a href="${esc(site.links.github)}" target="_blank" rel="noopener">GitHub</a></li>
        <li><a href="${esc(site.links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>
      </ul>
    </div>
  </div>
  <div class="grade rodape-base">
    <p>${esc(site.nome)} · ${esc(site.cidade)}, Pará · atendimento em todo o Brasil</p>
    <p>Pesquisa em geociência: <a href="${esc(site.links.resonanza)}" target="_blank" rel="noopener">resonanza.com.br</a></p>
  </div>
  ${semCtaFixo ? '' : `<a class="whats-fixo" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="fixo">WhatsApp</a>`}
</footer>`;
}

function faixaPrecos() {
  const v = catalogo.servicos.map((s) => s.preco).filter((x) => x != null);
  return `${brl(Math.min(...v))} a ${brl(Math.max(...v))} ou mais`;
}

function schemaBase() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': site.baseUrl + '/#negocio',
    name: `${site.nome}, desenvolvimento de software`,
    url: site.baseUrl + '/',
    image: site.baseUrl + site.imagemCompartilhamento,
    telephone: '+' + site.whatsapp,
    email: site.email,
    areaServed: [{ '@type': 'City', name: 'Belém' }, { '@type': 'Country', name: 'Brasil' }],
    address: { '@type': 'PostalAddress', addressLocality: site.cidade, addressRegion: site.estado, addressCountry: site.pais },
    founder: {
      '@type': 'Person',
      name: site.nome,
      jobTitle: site.titulo,
      sameAs: [site.links.github, site.links.linkedin, site.links.resonanza]
    },
    priceRange: faixaPrecos()
  };
}

function schemaMigalhas(itens) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([h, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: site.baseUrl + h }))
  };
}

export function schemaServico(s, caminho) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.nome,
    description: s.problema,
    provider: { '@id': site.baseUrl + '/#negocio' },
    areaServed: { '@type': 'Country', name: 'Brasil' },
    url: site.baseUrl + caminho,
    ...(s.preco != null
      ? { offers: { '@type': 'Offer', priceCurrency: 'BRL', price: String(s.preco), priceSpecification: { '@type': 'PriceSpecification', minPrice: s.preco, priceCurrency: 'BRL' } } }
      : {})
  };
}

export function schemaFaq(pares) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pares.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  };
}
