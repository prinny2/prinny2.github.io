// Define cada página do site. O texto comercial fica aqui e em src/content;
// preços e condições vêm só de src/config/servicos.json.
import { projetos } from './content/projetos.mjs';
import { paginasSeo, perguntasFrequentes, etapasContratacao } from './content/paginas.mjs';
import {
  site, catalogo, esc, brl, servico, precoTexto, precoCurto, pagamentoTexto, recorrente,
  pagina, criarLinks, wa, schemaServico, schemaFaq
} from './templates/layout.mjs';

const statusRotulo = { 'em-uso': 'No ar', 'codigo-aberto': 'Código aberto', pausado: 'Em pausa', encerrado: 'Encerrado', pesquisa: 'Pesquisa' };

const faqTexto = (t) =>
  t
    .replace(/\{preco:([\w-]+)\}/g, (_, id) => brl(servico(id).preco))
    .replace(/\{prazo:([\w-]+)\}/g, (_, id) => servico(id).prazo.toLowerCase())
    .replace('{pagamento}', `${catalogo.condicoesPadrao.pagamento} Em projetos maiores: ${catalogo.condicoesPadrao.pagamentoProjetosMaiores.charAt(0).toLowerCase()}${catalogo.condicoesPadrao.pagamentoProjetosMaiores.slice(1)}`)
    .replace('{ajustes}', catalogo.condicoesPadrao.ajustes)
    .replace('{propriedade}', catalogo.condicoesPadrao.propriedade);

const faqResolvido = () => perguntasFrequentes.map(([q, a]) => [q, faqTexto(a)]);

const img = (l, i, cls = '', carregar = 'lazy') =>
  i ? `<img class="${cls}" src="${l.a('/assets/img/' + i.src)}" alt="${esc(i.alt)}" width="${i.w}" height="${i.h}" loading="${carregar}" decoding="async">` : '';

const cabecalhoSecao = (rotulo, titulo, texto = '', nivel = 2) =>
  `<div class="secao-cabeca"><p class="rotulo">${esc(rotulo)}</p><h${nivel}>${titulo}</h${nivel}>${texto ? `<p class="secao-texto">${texto}</p>` : ''}</div>`;

const cartaoServico = (s, l, completo = false) => {
  const r = recorrente(s.manutencao);
  return `<article class="servico" id="${s.id}">
  <header><h3>${esc(s.nome)}</h3><p class="preco"><span>${s.preco == null ? '' : 'a partir de'}</span> ${esc(precoCurto(s))}</p></header>
  <p class="servico-problema">${esc(s.problema)}</p>
  ${completo ? `
  <dl class="servico-dados">
    <div><dt>Para quem</dt><dd>${esc(s.publico)}</dd></div>
    <div><dt>Prazo</dt><dd>${esc(s.prazo)}</dd></div>
    <div><dt>Pagamento</dt><dd>${esc(pagamentoTexto(s))}</dd></div>
    ${r ? `<div><dt>Manutenção opcional</dt><dd>${esc(r.nome)}: ${brl(r.preco)} por ${r.periodo}. ${esc(r.inclui)}</dd></div>` : ''}
  </dl>
  <div class="servico-colunas">
    <div><p class="mini">O que você recebe</p><ul>${s.entregaveis.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <div><p class="mini">Exemplos</p><ul>${s.exemplos.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <div><p class="mini">Fora do escopo</p><ul class="lista-limites">${s.limites.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
  </div>` : `<p class="servico-prazo">${esc(s.prazo)}</p>`}
  <div class="acoes">
    <a class="botao botao-acao" href="${l.a('/orcamento/')}?tipo=${s.id}" data-evento="cta_orcamento" data-local="servico-${s.id}">Pedir orçamento</a>
    ${s.paginaSeo && completo ? `<a class="link-seta" href="${l.a(s.paginaSeo)}">Saiba mais</a>` : ''}
    ${!completo ? `<a class="link-seta" href="${l.a('/servicos/')}#${s.id}">Detalhes</a>` : ''}
  </div>
</article>`;
};

const cartaoProjeto = (p, l, grande = false) => `<article class="projeto${grande ? ' projeto-grande' : ''}">
  <a class="projeto-link" href="${l.a('/projetos/' + p.slug + '/')}">
    <div class="projeto-imagem${p.imagem ? '' : ' projeto-sem-imagem'}">${p.imagem ? img(l, p.imagem) : `<pre aria-hidden="true"># exemplo de saída
decisao: "aceitar"\nscore: 86\nmotivos:\n  - contato válido\n  - empresa informada\n  - pediu orçamento</pre>`}</div>
    <div class="projeto-texto">
      <p class="status status-${p.status}">${statusRotulo[p.status]}</p>
      <h3>${esc(p.nome)}</h3>
      <p>${esc(p.resumo)}</p>
      <p class="projeto-stack">${p.stack.slice(0, 4).map(esc).join(' · ')}</p>
    </div>
  </a>
</article>`;

const blocoEtapas = () => `<ol class="etapas">${etapasContratacao.map(([t, d], i) => `<li><span class="etapa-num" aria-hidden="true">${String(i + 1)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`;

const blocoFaq = (pares) => `<div class="faq">${pares.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

const chamadaFinal = (l, titulo = 'Conte o que você precisa. Eu respondo com prazo e preço.') => `<section class="faixa faixa-escura chamada-final">
  <div class="grade">
    <h2>${titulo}</h2>
    <div class="acoes">
      <a class="botao botao-acao" href="${l.a('/orcamento/')}" data-evento="cta_orcamento" data-local="chamada-final">Pedir orçamento</a>
      <a class="botao botao-contorno-claro" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="chamada-final">Falar no WhatsApp</a>
    </div>
    <p class="nota-clara">${esc(site.atendimento)}</p>
  </div>
</section>`;

// ---------- páginas ----------

function inicio(l) {
  const menor = Math.min(...catalogo.servicos.filter((s) => s.preco != null).map((s) => s.preco));
  const destaque = ['site-catalogo', 'atendimento-ia', 'automacao-empresarial', 'sistema-personalizado'].map(servico);
  const prova = projetos.filter((p) => p.grupo === 'produtos');
  return {
    titulo: 'Vinícius Freire · Sites, sistemas e automações com IA em Belém',
    descricao: 'Desenvolvedor independente em Belém do Pará. Sites, sistemas e automações com inteligência artificial para empresas que querem vender mais e trabalhar melhor. Preço fechado antes de começar.',
    conteudo: `
<section class="abertura">
  <div class="grade abertura-grade">
    <div class="abertura-texto">
      <p class="rotulo">Desenvolvedor independente · Belém do Pará · atendimento em todo o Brasil</p>
      <h1>Tecnologia sob medida para empresas que querem vender mais e trabalhar melhor.</h1>
      <p class="abertura-sub">Desenvolvo sites, sistemas e automações com inteligência artificial, conectando tecnologia às necessidades reais do seu negócio.</p>
      <div class="acoes">
        <a class="botao botao-acao botao-grande" href="${l.a('/orcamento/')}" data-evento="cta_orcamento" data-local="abertura">Pedir orçamento</a>
        <a class="botao botao-contorno botao-grande" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="abertura">Falar no WhatsApp</a>
      </div>
      <p class="abertura-nota">Projetos a partir de <strong>${brl(menor)}</strong>. Preço fechado antes de começar.</p>
    </div>
    <figure class="abertura-prova">
      ${img(l, projetos[0].imagem, 'prova-a', 'eager')}
      ${img(l, projetos[1].imagem, 'prova-b')}
      ${img(l, projetos[4].imagem, 'prova-c')}
      <figcaption>Telas reais de projetos meus: LeadBellus, AD Gastronomia e o mapa do aquífero Açu da ResonAnza.</figcaption>
    </figure>
  </div>
</section>

<section class="faixa">
  <div class="grade">
    ${cabecalhoSecao('O problema', 'O que costuma travar uma empresa pequena não é falta de cliente. É tempo.')}
    <ol class="problemas">
      <li><h3>Foto e preço um por um</h3><p>Você responde a mesma pergunta dezenas de vezes por dia no WhatsApp, e o cliente desiste antes de receber o preço.</p><p class="resolve">Resolve: <a href="${l.a('/sites-para-lojas/')}">site-catálogo</a></p></li>
      <li><h3>Mensagem sem resposta</h3><p>A pergunta chega fora do horário, cada pessoa responde de um jeito e o “achei caro” fica sem retorno.</p><p class="resolve">Resolve: <a href="${l.a('/ia-para-clinicas/')}">atendimento com IA</a></p></li>
      <li><h3>Copiar e colar toda semana</h3><p>Pedido do formulário vai para a planilha na mão, o lembrete depende de alguém lembrar e o fechamento do mês leva um dia.</p><p class="resolve">Resolve: <a href="${l.a('/automacao-empresarial/')}">automação</a></p></li>
    </ol>
  </div>
</section>

<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('O que eu entrego', 'Do primeiro site ao sistema da operação.', 'Cada serviço tem escopo, prazo e preço inicial publicados. Você sabe o que entra e o que fica fora antes de pagar.')}
    <div class="servicos-grade">${destaque.map((s) => cartaoServico(s, l)).join('')}</div>
    <p class="mais"><a class="link-seta" href="${l.a('/servicos/')}">Ver os ${catalogo.servicos.length} serviços, com prazos e condições</a></p>
  </div>
</section>

<section class="faixa">
  <div class="grade">
    ${cabecalhoSecao('Evidências', 'Projetos que eu construí sozinho, com o status real de cada um.', 'Publicado não quer dizer vendido. Cada estudo de caso diz o que funciona, o que não deu certo e onde conferir.')}
    <div class="projetos-grade">${prova.map((p, i) => cartaoProjeto(p, l, i === 0)).join('')}</div>
    <div class="numeros">
      <div><strong>800+</strong><span>casos de teste automáticos nos repositórios públicos do LeadBellus e do Lead Intelligence</span></div>
      <div><strong>3</strong><span>fornecedores de IA em sequência no LeadBellus, para o produto não parar</span></div>
      <div><strong>52.564</strong><span>documentos públicos de poços lidos por OCR na pesquisa da ResonAnza</span></div>
    </div>
    <p class="mais"><a class="link-seta" href="${l.a('/projetos/')}">Todos os projetos e a pesquisa</a></p>
  </div>
</section>

<section class="faixa faixa-escura">
  <div class="grade demos-chamada">
    ${cabecalhoSecao('Demonstrações', 'Teste antes de conversar.', 'Cinco demonstrações que rodam no seu navegador, com dados fictícios: catálogo com pedido, respostas para clínica, qualificação de contatos, painel de vendas e um fluxo automático.')}
    <a class="botao botao-acao" href="${l.a('/demonstracoes/')}" data-evento="demo_aberta" data-local="inicio">Abrir as demonstrações</a>
  </div>
</section>

<section class="faixa">
  <div class="grade">
    ${cabecalhoSecao('Quanto custa começar', 'Preços iniciais publicados.')}
    <table class="tabela-precos">
      <thead><tr><th scope="col">Serviço</th><th scope="col">Preço inicial</th><th scope="col">Prazo</th></tr></thead>
      <tbody>${catalogo.servicos.map((s) => `<tr><th scope="row"><a href="${l.a('/servicos/')}#${s.id}">${esc(s.nome)}</a></th><td>${esc(precoCurto(s))}</td><td>${esc(s.prazo)}</td></tr>`).join('')}</tbody>
    </table>
    <p class="nota">${esc(catalogo.condicoesPadrao.pagamento)} Manutenção mensal opcional a partir de ${brl(Math.min(...Object.values(catalogo.recorrentes).map((r) => r.preco)))}.</p>
  </div>
</section>

<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('Como funciona', 'Seis passos, tudo por escrito.')}
    ${blocoEtapas()}
    <p class="mais"><a class="link-seta" href="${l.a('/como-contratar/')}">Detalhes da contratação</a></p>
  </div>
</section>

<section class="faixa">
  <div class="grade sobre-curto">
    <img src="${l.a('/assets/img/vinicius.webp')}" alt="Foto de Vinícius Freire" width="148" height="148" loading="lazy">
    <div>
      ${cabecalhoSecao('Quem faz', 'Você fala direto com quem escreve o código.')}
      <p>Sou o Vinícius, de Belém. Em 2026 construí e publiquei sozinho um assistente de vendas com IA, uma loja digital com Pix e cartão, sites de pedido pelo WhatsApp e uma plataforma de pesquisa com dados públicos de poços de petróleo. Não tem agência no meio: quem responde o WhatsApp é quem faz o projeto.</p>
      <p><a class="link-seta" href="${l.a('/sobre/')}">Sobre mim</a></p>
    </div>
  </div>
</section>

<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('Perguntas frequentes', 'Antes de pedir orçamento.')}
    ${blocoFaq(faqResolvido().slice(0, 5))}
    <p class="mais"><a class="link-seta" href="${l.a('/perguntas-frequentes/')}">Todas as perguntas</a></p>
  </div>
</section>
${chamadaFinal(l)}`,
    schema: [schemaFaq(faqResolvido().slice(0, 5))]
  };
}

function servicos(l) {
  return {
    titulo: 'Serviços e preços',
    descricao: 'Landing page, site-catálogo, site institucional, atendimento com IA, automação, sistemas, integrações e consultoria. Preços iniciais, prazos, limites e condições de pagamento.',
    migalhas: [['/', 'Início'], ['/servicos/', 'Serviços']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Serviços', 'O que eu faço, por quanto e em quanto tempo.', 'Cada serviço mostra para quem é, o que resolve, o que você recebe, o prazo e o que fica fora. O preço final vai por escrito antes de qualquer pagamento.', 1)}
    <nav class="ancoras" aria-label="Categorias">${catalogo.categorias.map((c) => `<a href="#cat-${c.id}">${esc(c.nome)}</a>`).join('')}</nav>
  </div>
</section>
${catalogo.categorias.map((c, i) => `
<section class="faixa${i % 2 ? ' faixa-cinza' : ''}" id="cat-${c.id}">
  <div class="grade">
    ${cabecalhoSecao(c.nome, esc(c.resumo))}
    <div class="servicos-lista">${catalogo.servicos.filter((s) => s.categoria === c.id).map((s) => cartaoServico(s, l, true)).join('')}</div>
  </div>
</section>`).join('')}
<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('Depois da entrega', 'Planos mensais opcionais.', 'Nenhum é obrigatório. Sem plano, o projeto é seu e você decide onde hospedar e quem mantém.')}
    <div class="planos">${Object.values(catalogo.recorrentes).map((r) => `<div class="plano"><h3>${esc(r.nome)}</h3><p class="preco">${brl(r.preco)}<span> por ${esc(r.periodo)}</span></p><p>${esc(r.inclui)}</p></div>`).join('')}</div>
    <ul class="condicoes">
      <li>${esc(catalogo.condicoesPadrao.pagamento)}</li>
      <li>${esc(catalogo.condicoesPadrao.ajustes)}</li>
      <li>${esc(catalogo.condicoesPadrao.propriedade)}</li>
    </ul>
  </div>
</section>
${chamadaFinal(l, 'Não sabe qual serviço escolher? Descreva o problema.')}`,
    schema: catalogo.servicos.map((s) => schemaServico(s, '/servicos/#' + s.id))
  };
}

function projetosPagina(l) {
  const produtos = projetos.filter((p) => p.grupo === 'produtos');
  const pesquisa = projetos.filter((p) => p.grupo === 'pesquisa');
  return {
    titulo: 'Projetos e estudos de caso',
    descricao: 'Estudos de caso de LeadBellus, AD Gastronomia, Kit Reta Final e Lead Intelligence, com contexto, arquitetura, evidências e limitações. E a pesquisa da ResonAnza.',
    migalhas: [['/', 'Início'], ['/projetos/', 'Projetos']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Projetos', 'O que eu construí, como, e o que aconteceu depois.', 'Todos foram feitos por mim, sozinho. Nenhum tem cliente pagante que eu possa citar; o status de cada um está no cartão.', 1)}
    <div class="projetos-grade">${produtos.map((p, i) => cartaoProjeto(p, l, i === 0)).join('')}</div>
  </div>
</section>
<section class="faixa faixa-escura">
  <div class="grade">
    ${cabecalhoSecao('Pesquisa, engenharia e inovação', 'ResonAnza é uma iniciativa própria, não um serviço de desenvolvimento.', 'É onde testo, em escala, leitura de documentos, engenharia de dados e validação estatística. Está em fase de estudo.')}
    <div class="projetos-grade">${pesquisa.map((p) => cartaoProjeto(p, l, true)).join('')}</div>
    <p class="nota-clara">Mais sobre a ResonAnza em <a href="${esc(site.links.resonanza)}" target="_blank" rel="noopener">resonanza.com.br</a>.</p>
  </div>
</section>
${chamadaFinal(l)}`
  };
}

function estudoDeCaso(p, l) {
  const relacionados = p.servicos.map(servico);
  const caminho = `/projetos/${p.slug}/`;
  return {
    caminho,
    titulo: `${p.nome}: estudo de caso`,
    descricao: p.resumo,
    migalhas: [['/', 'Início'], ['/projetos/', 'Projetos'], [caminho, p.nome]],
    conteudo: `
<article class="caso">
  <header class="faixa faixa-topo">
    <div class="grade caso-cabeca">
      <p class="rotulo">${p.grupo === 'pesquisa' ? 'Pesquisa, engenharia e inovação' : 'Estudo de caso'}</p>
      <h1>${esc(p.nome)}</h1>
      <p class="caso-resumo">${esc(p.resumo)}</p>
      <dl class="caso-ficha">
        <div><dt>Status</dt><dd><span class="status status-${p.status}">${statusRotulo[p.status]}</span> ${esc(p.statusTexto)}</dd></div>
        <div><dt>Tecnologias</dt><dd>${p.stack.map(esc).join(', ')}</dd></div>
        <div><dt>Links</dt><dd>${p.links.map(([t, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</dd></div>
      </dl>
    </div>
    ${p.imagem ? `<div class="grade"><figure class="caso-imagem">${img(l, p.imagem, '', 'eager')}<figcaption>${esc(p.imagem.alt)}</figcaption></figure></div>` : ''}
  </header>
  <div class="grade caso-corpo">
    <section><h2>Contexto</h2><p>${esc(p.contexto)}</p></section>
    <section><h2>Problema</h2><p>${esc(p.problema)}</p></section>
    <section><h2>Solução</h2><p>${esc(p.solucao)}</p></section>
    <section><h2>Minha contribuição</h2><p>${esc(p.contribuicao)}</p></section>
    <section class="largo"><h2>Arquitetura</h2>
      <ol class="arquitetura">${p.arquitetura.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ol>
    </section>
    <section><h2>Decisões técnicas</h2><ul>${p.decisoes.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>
    <section><h2>Evidências</h2><dl class="evidencias">${p.evidencias.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>
    <section class="limites"><h2>Limitações</h2><ul>${p.limitacoes.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>
    ${p.demo ? `<section><h2>Demonstração</h2><p>Uma versão simplificada, com dados fictícios, roda no navegador.</p><p><a class="botao botao-contorno" href="${l.a('/demonstracoes/')}#${p.demo}" data-evento="demo_aberta" data-local="caso-${p.slug}">Abrir a demonstração</a></p></section>` : ''}
  </div>
  ${p.grupo === 'pesquisa' ? `<div class="grade"><p class="nota">A ResonAnza é uma iniciativa empresarial independente. Para conhecer a pesquisa, acesse <a href="${esc(site.links.resonanza)}" target="_blank" rel="noopener">resonanza.com.br</a>.</p></div>` : ''}
  <section class="faixa faixa-cinza">
    <div class="grade">
      ${cabecalhoSecao('Serviços relacionados', 'Quer algo parecido para o seu negócio?')}
      <div class="servicos-grade">${relacionados.map((s) => cartaoServico(s, l)).join('')}</div>
    </div>
  </section>
</article>
${chamadaFinal(l)}`
  };
}

function demonstracoes(l) {
  const demos = [
    ['catalogo', 'Catálogo com pedido no WhatsApp', 'Escolha produtos e veja a mensagem que chegaria ao lojista.', 'AD Gastronomia', 'ad-gastronomia'],
    ['atendimento', 'Atendimento assistido por IA', 'Escolha a mensagem da cliente e o tom: aparecem três sugestões para a equipe revisar.', 'LeadBellus', 'leadbellus'],
    ['qualificacao', 'Qualificação explicável de contatos', 'Preencha um contato e veja a decisão, a pontuação e os motivos.', 'Lead Intelligence', 'lead-intelligence'],
    ['painel', 'Painel de vendas', 'Troque o período e o canal para ver os números de uma loja fictícia.', null, null],
    ['fluxo', 'Automação de um fluxo administrativo', 'Processe um pedido e acompanhe cada etapa automática.', 'Kit Reta Final', 'kit-reta-final']
  ];
  return {
    titulo: 'Demonstrações interativas',
    descricao: 'Cinco demonstrações que rodam no navegador com dados fictícios: catálogo com pedido no WhatsApp, respostas para clínica, qualificação de contatos, painel de vendas e automação de pedidos.',
    migalhas: [['/', 'Início'], ['/demonstracoes/', 'Demonstrações']],
    scripts: ['/assets/js/demos.js'],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Demonstrações', 'Veja funcionando antes de conversar.', 'Tudo aqui usa <strong>dados fictícios</strong> e roda só no seu navegador: nada é enviado, salvo ou cobrado. Nas versões reais, os dados vêm do seu negócio.', 1)}
    <nav class="ancoras" aria-label="Demonstrações">${demos.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</nav>
  </div>
</section>
${demos.map(([id, t, d, caso, slug], i) => `
<section class="faixa${i % 2 ? ' faixa-cinza' : ''}" id="${id}">
  <div class="grade demo">
    <div class="demo-texto">
      <p class="rotulo">Demonstração ${i + 1} · dados fictícios</p>
      <h2>${esc(t)}</h2>
      <p>${esc(d)}</p>
      ${caso ? `<p class="nota">Baseada no projeto <a href="${l.a('/projetos/' + slug + '/')}">${esc(caso)}</a>.</p>` : ''}
    </div>
    <div class="demo-palco" data-demo="${id}"><p class="nota">Esta demonstração precisa de JavaScript ativado.</p></div>
  </div>
</section>`).join('')}
${chamadaFinal(l, 'Quer uma versão disso com os dados do seu negócio?')}`
  };
}

function orcamento(l) {
  const tipos = [...catalogo.servicos.map((s) => [s.id, s.nome, precoTexto(s)]), ['nao-sei', 'Ainda não sei', 'Eu ajudo a escolher']];
  const segmentos = ['Restaurante, cozinha ou delivery', 'Loja ou comércio', 'Clínica ou consultório', 'Prestação de serviços', 'Educação ou cursos', 'Indústria ou construção', 'Outro'];
  const ferramentas = ['WhatsApp', 'Instagram', 'Planilha', 'Site atual', 'Sistema próprio', 'Google Meu Negócio', 'Nenhuma'];
  const prazos = ['Sem pressa', 'Este mês', 'Nas próximas 2 semanas', 'Urgente'];
  const faixas = catalogo.faixasInvestimento;
  const radios = (nome, itens) => itens.map((v) => `<label class="opcao"><input type="radio" name="${nome}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
  return {
    titulo: 'Pedir orçamento',
    descricao: 'Descreva o que você precisa em poucos passos e envie o resumo pelo WhatsApp. Resposta em até 1 dia útil, com prazo e preço.',
    migalhas: [['/', 'Início'], ['/orcamento/', 'Orçamento']],
    scripts: ['/assets/js/orcamento.js'],
    semCtaFixo: true,
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade orcamento-grade">
    <div class="orcamento-lado">
      ${cabecalhoSecao('Orçamento', 'Conte o que você precisa.', 'Quatro passos rápidos. No fim, você vê o resumo e envia pelo WhatsApp. Respondo em até 1 dia útil.', 1)}
      <p class="nota">Prefere conversar? <a href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="orcamento">Chame no WhatsApp</a>, sem preencher nada.</p>
      <p class="nota">Privacidade: este site não guarda o que você digita. O resumo vai só na mensagem que você mesmo envia. A origem da visita, como o nome de um anúncio, fica guardada só no seu navegador durante a visita e aparece no resumo.</p>
    </div>
    <form id="orcamento" class="orcamento" novalidate data-whatsapp="${esc(site.whatsapp)}">
      <ol class="passos" aria-label="Progresso">
        <li data-passo-indicador="1" aria-current="step">Solução</li><li data-passo-indicador="2">Negócio</li><li data-passo-indicador="3">Prazo</li><li data-passo-indicador="4">Contato</li>
      </ol>
      <p class="sr-only" aria-live="polite" id="passo-anuncio"></p>

      <fieldset data-passo="1">
        <legend>Que tipo de solução você procura?</legend>
        <div class="opcoes opcoes-tipo">${tipos.map(([id, n, p]) => `<label class="opcao opcao-tipo"><input type="radio" name="tipo" value="${id}" data-nome="${esc(n)}"><span><strong>${esc(n)}</strong><small>${esc(p)}</small></span></label>`).join('')}</div>
        <p class="erro" data-erro="tipo"></p>
      </fieldset>

      <fieldset data-passo="2" hidden>
        <legend>Sobre o seu negócio</legend>
        <label class="campo" for="segmento">Segmento</label>
        <select id="segmento" name="segmento"><option value="">Escolha</option>${segmentos.map((s) => `<option>${esc(s)}</option>`).join('')}</select>
        <p class="erro" data-erro="segmento"></p>
        <label class="campo" for="problema">O que você precisa resolver?</label>
        <textarea id="problema" name="problema" rows="4" maxlength="600" placeholder="Ex.: passo o dia mandando foto e preço no WhatsApp e quero um catálogo com pedido."></textarea>
        <p class="erro" data-erro="problema"></p>
        <p class="campo">Ferramentas que você usa hoje</p>
        <div class="opcoes">${ferramentas.map((f) => `<label class="opcao"><input type="checkbox" name="ferramentas" value="${esc(f)}"><span>${esc(f)}</span></label>`).join('')}</div>
      </fieldset>

      <fieldset data-passo="3" hidden>
        <legend>Prazo e investimento</legend>
        <p class="campo">Para quando você precisa?</p>
        <div class="opcoes">${radios('prazo', prazos)}</div>
        <p class="campo">Quanto pretende investir?</p>
        <div class="opcoes">${radios('investimento', faixas)}</div>
        <p class="nota">Isso ajuda a propor o escopo certo. Não muda o preço publicado.</p>
      </fieldset>

      <fieldset data-passo="4" hidden>
        <legend>Como falo com você?</legend>
        <div class="campos-duplos">
          <div><label class="campo" for="nome">Nome</label><input id="nome" name="nome" autocomplete="name" maxlength="120"><p class="erro" data-erro="nome"></p></div>
          <div><label class="campo" for="whatsapp">WhatsApp com DDD</label><input id="whatsapp" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(91) 9 0000-0000"><p class="erro" data-erro="whatsapp"></p></div>
          <div><label class="campo" for="empresa">Empresa <span class="opcional">(opcional)</span></label><input id="empresa" name="empresa" autocomplete="organization" maxlength="120"></div>
          <div><label class="campo" for="email">E-mail <span class="opcional">(opcional)</span></label><input id="email" name="email" type="email" autocomplete="email" maxlength="120"><p class="erro" data-erro="email"></p></div>
        </div>
        <label class="campo" for="complemento">Mais alguma informação? <span class="opcional">(opcional)</span></label>
        <textarea id="complemento" name="complemento" rows="3" maxlength="600"></textarea>
        <div class="isca" aria-hidden="true"><label for="site_url">Não preencha</label><input id="site_url" name="site_url" tabindex="-1" autocomplete="off"></div>
      </fieldset>

      <div class="resumo" data-passo="5" hidden>
        <h2 tabindex="-1" id="resumo-titulo">Seu pedido está pronto</h2>
        <p>Confira o resumo e envie pelo WhatsApp. Ele só sai quando você tocar em Enviar no app.</p>
        <pre id="resumo-texto"></pre>
        <div class="acoes">
          <a class="botao botao-acao botao-grande" id="enviar-whatsapp" href="#" target="_blank" rel="noopener">Enviar no WhatsApp</a>
          <button class="botao botao-contorno" type="button" id="copiar">Copiar texto</button>
          <button class="botao botao-texto" type="button" data-acao="editar">Editar respostas</button>
        </div>
        <p class="nota">Se o WhatsApp não abrir, copie o texto e envie para ${esc(site.whatsappExibicao)} ou para ${esc(site.email)}.</p>
      </div>

      <div class="navegacao-passos">
        <button class="botao botao-texto" type="button" data-acao="voltar" hidden>Voltar</button>
        <button class="botao botao-acao" type="button" data-acao="avancar">Continuar</button>
      </div>
    </form>
  </div>
</section>`
  };
}

function sobre(l) {
  return {
    titulo: 'Sobre Vinícius Freire',
    descricao: 'Vinícius Freire, desenvolvedor independente em Belém do Pará: como trabalho, o que já construí e as ferramentas que uso.',
    migalhas: [['/', 'Início'], ['/sobre/', 'Sobre']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade sobre">
    <div>
      ${cabecalhoSecao('Sobre', 'Desenvolvedor independente em Belém do Pará.', '', 1)}
      <p>Sou o Vinícius. Trabalho sozinho, do banco de dados à página de pagamento, e atendo empresas de qualquer cidade do Brasil pelo WhatsApp e por vídeo.</p>
      <p>Em 2026 publiquei um assistente de vendas com IA para clínicas, uma loja digital com Pix e cartão, sites de pedido pelo WhatsApp e uma biblioteca aberta de qualificação de contatos. Também conduzo a ResonAnza, uma pesquisa que relê dados públicos de poços de petróleo para mapear água subterrânea.</p>
      <p>Nem tudo deu certo. O LeadBellus funciona, mas nenhuma clínica pagou por ele. Isso está escrito no estudo de caso, junto com o que aprendi sobre vender, e não só construir.</p>
    </div>
    <img class="sobre-foto" src="${l.a('/assets/img/vinicius.webp')}" alt="Foto de Vinícius Freire" width="148" height="148">
  </div>
</section>
<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('Como eu trabalho', 'Regras que valem para todo projeto.')}
    <ul class="principios">
      <li><h3>Escopo antes de código</h3><p>O que entra e o que fica fora vai por escrito antes de qualquer pagamento.</p></li>
      <li><h3>Nada inventado</h3><p>Sem depoimento falso, número inflado ou promessa de resultado. Nem no meu site, nem no seu.</p></li>
      <li><h3>IA com uma pessoa no controle</h3><p>Quando uso IA, uma pessoa revisa o que sai para o cliente final.</p></li>
      <li><h3>Tudo fica com você</h3><p>Código, domínio e contas no seu nome depois do pagamento final.</p></li>
      <li><h3>Testes nas partes críticas</h3><p>Regras que mexem com dinheiro, prazo ou dados pessoais têm teste automático.</p></li>
      <li><h3>Custo mensal baixo</h3><p>Prefiro hospedagem estática e ferramentas que você já usa a servidores caros.</p></li>
    </ul>
  </div>
</section>
<section class="faixa">
  <div class="grade">
    ${cabecalhoSecao('Ferramentas', 'O que uso no dia a dia.')}
    <dl class="ferramentas">
      <div><dt>Web</dt><dd>Next.js, React, TypeScript, HTML e CSS, Tailwind</dd></div>
      <div><dt>Back-end e dados</dt><dd>Node.js, Python, FastAPI, Firestore, PostgreSQL, Supabase</dd></div>
      <div><dt>IA</dt><dd>OpenAI, Claude, Gemini, modelos locais com Ollama, OCR</dd></div>
      <div><dt>Pagamentos e mensagens</dt><dd>Stripe, Pix, API oficial do WhatsApp</dd></div>
      <div><dt>Infraestrutura</dt><dd>Docker, GitHub Actions, Google Cloud, Firebase, GitHub Pages</dd></div>
      <div><dt>Qualidade</dt><dd>Vitest, pytest, Playwright, testes cegos para modelos</dd></div>
    </dl>
    <p class="nota">Código público em <a href="${esc(site.links.github)}" target="_blank" rel="noopener">github.com/prinny2</a>. Pesquisa em <a href="${esc(site.links.resonanza)}" target="_blank" rel="noopener">resonanza.com.br</a>. <a href="${l.a('/en/')}" hreflang="en" lang="en">Portfolio in English</a>.</p>
  </div>
</section>
${chamadaFinal(l)}`
  };
}

function comoContratar(l) {
  return {
    titulo: 'Como contratar',
    descricao: 'Como funciona a contratação: pedido, escopo por escrito, entrada, prévia com ajustes e entrega. Condições de pagamento e o que acontece depois.',
    migalhas: [['/', 'Início'], ['/como-contratar/', 'Como contratar']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Como contratar', 'Do pedido à entrega, sem surpresa.', 'Tudo combinado por escrito, pelo WhatsApp ou por e-mail. Você só paga a parte final depois de aprovar.', 1)}
    ${blocoEtapas()}
  </div>
</section>
<section class="faixa faixa-cinza">
  <div class="grade duas-colunas">
    <div><h2>Pagamento</h2><ul class="condicoes"><li>${esc(catalogo.condicoesPadrao.pagamento)}</li><li>Projetos maiores: ${esc(catalogo.condicoesPadrao.pagamentoProjetosMaiores)}</li><li>Custos de terceiros, como domínio, IA e API do WhatsApp, ficam no seu nome e são pagos direto aos fornecedores.</li></ul></div>
    <div><h2>Depois da entrega</h2><ul class="condicoes"><li>${esc(catalogo.condicoesPadrao.propriedade)}</li><li>${esc(catalogo.condicoesPadrao.ajustes)}</li><li>Planos mensais opcionais a partir de ${brl(Math.min(...Object.values(catalogo.recorrentes).map((r) => r.preco)))}. Veja em <a href="${l.a('/servicos/')}">Serviços</a>.</li></ul></div>
  </div>
</section>
${chamadaFinal(l)}`
  };
}

function faqPagina(l) {
  const pares = faqResolvido();
  return {
    titulo: 'Perguntas frequentes',
    descricao: 'Respostas sobre preços, prazos, pagamento, propriedade do código, manutenção, uso de IA e atendimento fora de Belém.',
    migalhas: [['/', 'Início'], ['/perguntas-frequentes/', 'Perguntas frequentes']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Perguntas frequentes', 'O que as pessoas perguntam antes de contratar.', '', 1)}
    ${blocoFaq(pares)}
  </div>
</section>
${chamadaFinal(l, 'Ficou alguma dúvida? Pergunte direto.')}`,
    schema: [schemaFaq(pares)]
  };
}

function contato(l) {
  return {
    titulo: 'Contato',
    descricao: 'Fale com Vinícius Freire pelo WhatsApp ou por e-mail. Atendimento em Belém do Pará e em todo o Brasil.',
    migalhas: [['/', 'Início'], ['/contato/', 'Contato']],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade">
    ${cabecalhoSecao('Contato', 'Fale comigo do jeito que preferir.', esc(site.atendimento), 1)}
    <div class="contatos">
      <a class="contato" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="contato"><span class="mini">WhatsApp</span><strong>${esc(site.whatsappExibicao)}</strong><span>Mais rápido</span></a>
      <a class="contato" href="mailto:${esc(site.email)}" data-evento="email" data-local="contato"><span class="mini">E-mail</span><strong>${esc(site.email)}</strong><span>Para enviar arquivos</span></a>
      <a class="contato" href="${l.a('/orcamento/')}" data-evento="cta_orcamento" data-local="contato"><span class="mini">Orçamento</span><strong>Formulário em 4 passos</strong><span>Sai com o resumo pronto</span></a>
    </div>
    <p class="nota">Também estou no <a href="${esc(site.links.github)}" target="_blank" rel="noopener">GitHub</a> e no <a href="${esc(site.links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>. Sobre a ResonAnza: <a href="${esc(site.links.resonanza)}" target="_blank" rel="noopener">resonanza.com.br</a>.</p>
  </div>
</section>`
  };
}

function paginaSeo(p, l) {
  const faq = p.faq.map(([q, a]) => [q, faqTexto(a)]);
  const s = p.servico ? servico(p.servico) : null;
  const caso = p.caso ? projetos.find((x) => x.slug === p.caso) : null;
  const caminho = `/${p.slug}/`;
  const outros = paginasSeo.filter((x) => x.slug !== p.slug).slice(0, 4);
  return {
    caminho,
    titulo: p.titulo,
    descricao: p.descricao,
    migalhas: [['/', 'Início'], ['/servicos/', 'Serviços'], [caminho, p.h1]],
    conteudo: `
<section class="faixa faixa-topo">
  <div class="grade seo-abertura">
    <p class="rotulo">${s ? esc(s.nome) : 'Belém do Pará'}${s ? ` · ${esc(precoTexto(s))}` : ''}</p>
    <h1>${esc(p.h1)}</h1>
    <p class="abertura-sub">${esc(p.intro)}</p>
    <div class="acoes">
      <a class="botao botao-acao botao-grande" href="${l.a('/orcamento/')}${p.tipoOrcamento ? '?tipo=' + p.tipoOrcamento : ''}" data-evento="cta_orcamento" data-local="seo-${p.slug}">Pedir orçamento</a>
      <a class="botao botao-contorno botao-grande" href="${esc(wa())}" target="_blank" rel="noopener" data-evento="whatsapp_direto" data-local="seo-${p.slug}">Falar no WhatsApp</a>
    </div>
  </div>
</section>
<section class="faixa faixa-cinza">
  <div class="grade">
    ${cabecalhoSecao('O problema', 'O que isso resolve.')}
    <ol class="problemas">${p.dores.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="faixa">
  <div class="grade duas-colunas">
    <div>${cabecalhoSecao('Como funciona', 'Passo a passo.')}<ol class="lista-numerada">${p.comoFunciona.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
    ${s ? `<div>${cartaoServico(s, l, true)}</div>` : `<div><h2>Serviços</h2><ul class="lista-links">${catalogo.servicos.map((x) => `<li><a href="${l.a('/servicos/')}#${x.id}">${esc(x.nome)}</a> <span>${esc(precoTexto(x))}</span></li>`).join('')}</ul></div>`}
  </div>
</section>
${caso ? `<section class="faixa faixa-cinza"><div class="grade">${cabecalhoSecao('Exemplo real', 'Um projeto parecido que eu fiz.')}<div class="projetos-grade">${cartaoProjeto(caso, l, true)}</div></div></section>` : ''}
<section class="faixa">
  <div class="grade">
    ${cabecalhoSecao('Perguntas', 'Dúvidas comuns sobre isso.')}
    ${blocoFaq(faq)}
    <p class="nota">Veja também: ${outros.map((o) => `<a href="${l.a('/' + o.slug + '/')}">${esc(o.h1)}</a>`).join(' · ')}.</p>
  </div>
</section>
${chamadaFinal(l)}`,
    schema: [...(s ? [schemaServico(s, caminho)] : []), schemaFaq(faq)]
  };
}

function naoEncontrada(l) {
  return {
    titulo: 'Página não encontrada',
    descricao: 'A página que você procurou não existe.',
    conteudo: `<section class="faixa faixa-topo"><div class="grade">${cabecalhoSecao('Erro 404', 'Esta página não existe.', 'O endereço pode ter mudado. Comece pelo início ou fale comigo.', 1)}<div class="acoes"><a class="botao botao-acao" href="${l.a('/')}">Ir para o início</a><a class="botao botao-contorno" href="${l.a('/en/')}" hreflang="en">English portfolio</a></div></div></section>`
  };
}

// Lista final: [caminho, função]. O build gera /caminho/index.html para cada uma.
export function todasAsPaginas() {
  return [
    ['/', inicio],
    ['/servicos/', servicos],
    ['/projetos/', projetosPagina],
    ...projetos.map((p) => [`/projetos/${p.slug}/`, (l) => estudoDeCaso(p, l)]),
    ['/demonstracoes/', demonstracoes],
    ['/sobre/', sobre],
    ['/como-contratar/', comoContratar],
    ['/perguntas-frequentes/', faqPagina],
    ['/orcamento/', orcamento],
    ['/contato/', contato],
    ...paginasSeo.map((p) => [`/${p.slug}/`, (l) => paginaSeo(p, l)]),
    ['/404.html', naoEncontrada]
  ];
}

export function renderizar(caminho, fn, { previa = false } = {}) {
  const l = criarLinks(caminho === '/404.html' ? '/' : caminho, { previa, absoluto: caminho === '/404.html' && !previa });
  const d = fn(l);
  return pagina({ ...d, caminho: caminho === '/404.html' ? '/404.html' : caminho, l, previa });
}
