# Site comercial de Vinícius Freire

Site estático em português, servido pelo GitHub Pages em `prinny2.github.io`. O portfólio antigo em inglês continua em `/en/`, e os PDFs e imagens antigos ficam nos mesmos endereços.

## Como mudar preço, prazo ou condição

Tudo fica em [`src/config/servicos.json`](src/config/servicos.json). Depois de editar:

```bash
npm run build
npm test
```

Enquanto algum serviço ou plano tiver `"aprovado": false`, todas as páginas mostram um aviso de prévia e `npm run build:producao` se recusa a gerar o site. Para publicar, troque para `true` o que você aprovou e rode `npm run build:producao`.

Contato, WhatsApp e endereço do site ficam em [`src/config/site.json`](src/config/site.json).

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/config/` | Preços, condições, contato. Única fonte de valores. |
| `src/content/` | Estudos de caso, páginas por assunto, perguntas frequentes. Cada fato tem fonte. |
| `src/templates/`, `src/paginas.mjs` | Layout e montagem de cada página. |
| `scripts/build.mjs` | Gera o HTML na raiz do repositório, mais `sitemap.xml` e `robots.txt`. Sem dependências. |
| `assets/` | CSS, JavaScript, fontes Geist auto-hospedadas e imagens reais dos projetos. |
| `tests/unit/` | Regras do formulário, configuração e conferência do site gerado (Node puro). |
| `tests/integracao/` | Formulário e demonstrações num DOM simulado, e auditoria axe (jsdom). |
| `tests/e2e/` | Navegador real (Playwright): larguras de 360 a 1920 px, capturas, contraste, teclado. |
| `en/` | Portfólio antigo em inglês, sem mudanças de conteúdo. |
| `docs/` | Arquitetura, evolução futura e relatório da reformulação. |

O HTML gerado (`index.html`, `servicos/`, `projetos/` etc.) fica no repositório porque o GitHub Pages serve a raiz da branch `main` sem etapa de build. O teste `o site gerado na raiz está em dia com o código` falha se alguém editar `src/` e esquecer de rodar `npm run build`.

## Rodar no computador

```bash
npm install                      # só para os testes; o site não tem dependência
npm run build
npm run servir                   # abre em http://localhost:8080
npm test                         # testes rápidos, sem dependências
npm run test:integracao          # formulário, demonstrações e acessibilidade (jsdom + axe)
npx playwright install chromium
npm run test:e2e                 # navegador real; capturas em test-results/capturas/
```

`npm run previa` gera em `_previa/` uma cópia que funciona abrindo os arquivos direto, com links terminados em `index.html`.

## Publicar

1. Aprove os preços em `src/config/servicos.json` (`"aprovado": true`).
2. `npm run build:producao && npm test && npm run test:integracao`.
3. Abra um pull request da branch `redesign-comercial` para `main` e faça o merge. O GitHub Pages publica sozinho.

O estado anterior do site está guardado na branch `estado-anterior-2026-12-16`.

## Formulário de orçamento

O formulário não tem servidor: monta um resumo e abre o WhatsApp do visitante com a mensagem pronta para `src/config/site.json → whatsapp`. Nada é salvo pelo site. A origem da visita (UTM, `gclid`, `fbclid` ou site de referência) fica no `sessionStorage` do navegador durante a visita e entra no resumo. Os eventos `cta_orcamento`, `whatsapp_direto`, `orcamento_iniciado`, `orcamento_resumo`, `orcamento_enviado`, `demo_aberta` e `demo_usada` vão para `window.dataLayer` e, se um dia forem instalados, para o Google Analytics (`gtag`) e o Pixel da Meta (`fbq`, com `Lead` no envio). Nenhum script de terceiros é carregado hoje.
