# Relatório da reformulação · 16/12/2026

Branch `redesign-comercial`. Estado anterior guardado em `estado-anterior-2026-12-16`. Nada foi publicado: a `main`, que o GitHub Pages serve, não mudou.

## 1. Diagnóstico inicial

- **O que existia:** um site de uma página em inglês, em HTML puro, voltado a vaga remota (`index.html`), uma página de estudos de caso (`case-studies.html`), currículo e estudos em PDF. Sem build, sem dependências, sem formulário, sem `sitemap.xml`, `robots.txt` ou dados estruturados.
- **A preservar:** o portfólio em inglês e os endereços já divulgados (`/case-studies.html`, PDFs, imagens). O README do perfil no GitHub aponta para `prinny2.github.io` e para o currículo em PDF.
- **Evidências conferidas:**
  - LeadBellus: código público com 50 arquivos de teste e cerca de 570 casos (`leadvitta-app`); o site mostra “Estamos em pausa por enquanto” em 16/12/2026; nenhum cliente pagante.
  - AD Gastronomia: site no ar em `adgastronomia.com.br`; negócio da família, não cliente independente.
  - Kit Reta Final: páginas com Stripe Payment Links e Pix; entrega automática só no cartão; provas já passaram (13/12/2026); número de vendas não verificado.
  - Lead Intelligence: código aberto com cerca de 250 testes; não está hospedado como serviço.
  - ResonAnza e Orquestra: arquitetura e números públicos em `resonanza-architecture` (08/12/2026); código principal privado; contribuição do geólogo consultor separada da sua.
  - Ada: sem código ou documentação pública. Ficou fora do site.
- **Problemas do site antigo:** nenhuma oferta para empresa brasileira, nenhum caminho de contratação, fontes do Google Fonts carregadas de terceiros, imagens JPEG de até 258 KB, nenhuma página indexável por serviço.

## 2. Decisões de design

- Minimalismo suíço: branco, preto, cinzas e um vermelho só para ação (`#d71f15`, contraste 5,1:1 com branco). Faixas pretas para pesquisa e chamadas finais.
- Geist e Geist Mono auto-hospedadas. Títulos grandes com espaçamento negativo, grade de 12 colunas até 1280 px, linhas finas no lugar de cartões arredondados.
- A abertura mostra três telas reais (LeadBellus, AD Gastronomia, mapa do Açu) em vez de ilustração.
- Status honesto em cada projeto: No ar, Código aberto, Em pausa, Encerrado, Pesquisa.
- Botão fixo de WhatsApp só no celular; contato direto disponível em todas as páginas sem passar pelo formulário.

## 3. Alterações realizadas

- Site novo em português com 22 páginas: início, serviços, projetos, 5 estudos de caso, demonstrações, sobre, como contratar, perguntas frequentes, orçamento, contato, 7 páginas por assunto e 404.
- Preços, prazos, condições e planos mensais centralizados em `src/config/servicos.json`, todos marcados `"aprovado": false`.
- Formulário de orçamento em 4 etapas com resumo comercial enviado pelo WhatsApp.
- Cinco demonstrações com dados fictícios.
- SEO: metadados por página, Open Graph, canônicas, `sitemap.xml`, `robots.txt`, dados estruturados (`ProfessionalService`, `Service` com preço, `FAQPage`, `BreadcrumbList`).
- Portfólio em inglês movido para `/en/` com `<base href="/">`, sem mudança de conteúdo.

## 4. Arquivos

- Novos: `src/`, `scripts/build.mjs`, `assets/`, `tests/`, `docs/`, `package.json`, `playwright.config.mjs`, `.gitignore`, `.nojekyll`, `sitemap.xml`, `robots.txt`, `404.html` e as pastas geradas de cada página.
- Modificados: `index.html` (agora gerado), `README.md`.
- Movido: `index.html` antigo para `en/index.html`.
- Mantidos sem mudança: `case-studies.html`, `case-studies.pdf`, `vinicius-freire-resume.pdf` e as imagens antigas.

## 5. Funcionalidades

- Orçamento progressivo: tipo de solução, segmento, problema, ferramentas, prazo, faixa de investimento, contato e complemento. Validação por etapa com mensagens acessíveis, campo isca contra robôs, origem da visita (UTM, `gclid`, `fbclid`, site de referência) no resumo, botão de copiar.
- Eventos de conversão em `window.dataLayer`, prontos para GA4 ou Pixel da Meta, sem carregar nada de terceiros hoje.
- Demonstrações: catálogo com pedido, respostas para clínica com checagem de termos proibidos, qualificação explicável (regras portadas do Lead Intelligence), painel de vendas e fluxo automático com simulação de falha.
- Build de produção bloqueado enquanto houver preço não aprovado; aviso de prévia em todas as páginas até lá.

## 6. Testes executados e resultados reais

| Conjunto | Onde rodou | Resultado |
|---|---|---|
| `npm test` (28 testes: formulário, configuração, SEO, links internos, dados estruturados, preços só na configuração, `resonanza.com.br` em toda página, HTML em dia com o código) | Neste ambiente | 28 de 28 passaram |
| `npm run test:integracao` (formulário em jsdom, cinco demonstrações, axe em 22 páginas) | Neste ambiente | 32 de 32 passaram; nenhuma violação do axe, contraste excluído |
| `npm run test:e2e` (Playwright: 8 páginas × 6 larguras, estouro horizontal, console, axe com contraste, teclado, orçamento, LCP) | **Não rodou** | Escrito e pronto, mas este ambiente não consegue baixar um navegador |

## 7. Capturas de tela

Não foi possível gerar capturas aqui: o ambiente bloqueia o download do Chromium. O teste `tests/e2e/site.spec.mjs` salva capturas de página inteira em 360, 390, 768, 1024, 1440 e 1920 px em `test-results/capturas/` quando roda no seu computador.

## 8. Métricas de desempenho verificadas

Medido em arquivo (tamanho comprimido com gzip), não em navegador:

- Página inicial: HTML 6,3 KB, CSS 6,5 KB, JavaScript 2,8 KB, fonte 28 KB, imagens da abertura 168 KB em WebP. Cerca de 210 KB no total.
- Orçamento: HTML 4,2 KB e JavaScript 4,7 KB.
- Nenhum script ou fonte de terceiros.
- LCP e CLS não foram medidos; o teste E2E mede o LCP.

## 9. Problemas pendentes

- Rodar `npm run test:e2e` no seu Mac e revisar as capturas, principalmente 360 e 390 px.
- Aprovar ou mudar preços, prazos, limites e planos mensais (o de suporte, R$ 197, é proposta minha).
- O endereço `prinny2.github.io` passa a abrir o site comercial em português. Links de candidatura que apontam para ele levariam recrutadores ao site em português; o README do perfil pode passar a apontar para `/en/`.
- Confirmar como fica a nota fiscal (a pergunta frequente diz para confirmar no orçamento).
- Decidir se o texto “negócio da minha família” na AD Gastronomia fica como está.
- Ada: publicar só quando houver código, capturas ou documentação.
- Na prévia por arquivo, o link “Portfolio in English” não abre, porque `/en/` depende do domínio.

## 10. Custos operacionais estimados

- Hoje: R$ 0 (GitHub Pages, sem serviços externos).
- Domínio próprio opcional: cerca de R$ 40 por ano (`.com.br`).
- Evolução descrita em `docs/ARQUITETURA.md`, quase toda em planos gratuitos.

## 11. Instruções

Ver `README.md`: `npm run build`, `npm test`, `npm run test:integracao`, `npm run test:e2e`, `npm run build:producao` e merge da branch para publicar.

## 12. Recomendações comerciais priorizadas

1. Aprovar os preços e publicar antes de qualquer anúncio.
2. Mandar o link da página de cada serviço direto a negócios de Belém pelo WhatsApp e pôr na bio do Instagram e na ficha do Google, a custo zero.
3. Medir: ligar Cloudflare Web Analytics (gratuito, sem cookie) e acompanhar `orcamento_enviado`.
4. Só depois de pedidos chegando pelo contato direto, testar Google Pesquisa com orçamento pequeno nas páginas `/sites-para-lojas/` e `/sites-para-restaurantes/`.
5. Comprar um domínio próprio quando houver o primeiro cliente, para cartão de visita e anúncios.
