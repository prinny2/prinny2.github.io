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

## Applied AI demos · Vinícius Freire

[![Demo checks](https://github.com/prinny2/prinny2.github.io/actions/workflows/demos.yml/badge.svg)](https://github.com/prinny2/prinny2.github.io/actions/workflows/demos.yml)

[Explore the live portfolio](https://prinny2.github.io/en/?utm_source=github#demos) · [Read the architecture notes](https://github.com/Resonanza/resonanza-architecture)

The examples run in a browser without an API key or a login. The document audit replays a public historical record. The other demos use illustrative data.

| Demo | Try this |
| --- | --- |
| [Panorama](https://prinny2.github.io/panorama-native.html?utm_source=github) | Trace Sync in the native macOS captures, then try the [shutdown simulation](https://prinny2.github.io/panorama.html?utm_source=github) with fictional data. |
| [Source audit](https://prinny2.github.io/demos/source-audit/?utm_source=github) | Compare two readings with the second unit on a scanned page. |
| [Answer check](https://prinny2.github.io/demos/answer-check/?utm_source=github) | Test a valid citation attached to the wrong measurement. |
| [Tool approval](https://prinny2.github.io/demos/tool-review/?utm_source=github) | Edit the input after approval. |
| [Clinic replies · PT](https://prinny2.github.io/demos/clinic-replies/?utm_source=github) | Remove the appointment time and review three drafts. |
| [Webhook replay](https://prinny2.github.io/demos/webhook-replay/?utm_source=github) | Deliver retries out of order. |
| [Lead scoring · PT](https://prinny2.github.io/demos/lead-scoring/?utm_source=github) | Remove a contact field from a high-scoring lead. |
| [Reply review](https://prinny2.github.io/demos/reply-review/?utm_source=github) | Disable the carrier feed. |
| [Scheduling notes](https://prinny2.github.io/demos/note-check/?utm_source=github) | Change the confirmed slot. |
| [Detection threshold](https://prinny2.github.io/demos/threshold-lab/?utm_source=github) | Compare false alarms and missed detections. |
| [Intake routing](https://prinny2.github.io/demos/lead-routing/?utm_source=github) | Change the project deadline and inspect the rule. |

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). Each example lives under [demos](demos/). You can inspect the logic in its index.html.

## Check a change

Run `python3 -m unittest discover -s tests -v` and `node --test tests/traffic.cjs`. The offline tests check demo navigation, local assets, language declarations, heading structure, image alt attributes and accessible label references. GitHub Actions also checks JavaScript syntax on pushes to main and on pull requests.

## Privacy

The hosted portfolio and demo pages count visible loads by broad source. Each demo counts its first control action per load. The English portfolio and the two Panorama pages share one counter. Their first Panorama control change counts once per page load. No form values or full referring URLs are sent to the counters. A random per-load value handles duplicate events. The analytics code honors Do Not Track, Global Privacy Control and the opt-out on the page. Local runs and links with `?test=1` are excluded. Counts describe activity, not individual people.
