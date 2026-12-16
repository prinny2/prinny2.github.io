# Arquitetura e evolução

## Decisões

- **Site estático gerado por script Node sem dependências.** O site antigo era HTML puro no GitHub Pages. Um gerador pequeno mantém a hospedagem gratuita e sem build no servidor, e permite tirar preços do HTML e colocá-los num arquivo de configuração. Next.js seria mais pesado de manter para um site de conteúdo e exigiria mudar a configuração do Pages.
- **HTML gerado versionado na raiz.** O Pages serve a raiz da `main`. Um teste garante que o HTML está em dia com `src/`. Se um dia o Pages passar a publicar por GitHub Actions, o HTML sai do repositório e o build roda na Action.
- **Links relativos.** O mesmo HTML funciona em `prinny2.github.io`, num domínio próprio ou numa subpasta. A exceção é o `404.html`, que usa caminhos absolutos porque o Pages o serve em qualquer profundidade.
- **Fonte Geist auto-hospedada.** Sem chamada ao Google Fonts, o que evita enviar o IP do visitante a terceiros e um pedido a mais na primeira visita.
- **Formulário sem servidor.** O resumo vai pelo WhatsApp do próprio visitante. Não há banco de dados, então não há dado pessoal guardado, e a página diz isso. Quando houver registro de oportunidades, o texto de privacidade precisa mudar junto.
- **Demonstrações isoladas, com dados fictícios.** Rodam só no navegador, sem chave de API e sem endpoint. A demonstração de atendimento usa respostas escritas à mão e diz isso.
- **Ada fora do site.** Não há código nem documentação pública para conferir as afirmações sobre validação por modelos. Ver `src/content/projetos.mjs → projetosEmDocumentacao`.

## Evolução da operação comercial (não implementado)

Implementar só quando houver demanda que justifique. Custos são estimativas de dezembro de 2026, a confirmar na hora.

| Etapa | Como fazer com pouco custo | Custo estimado |
|---|---|---|
| Registro de oportunidades com consentimento | Cloudflare Worker + D1, ou Google Apps Script gravando numa planilha. O formulário envia o resumo para lá **e** abre o WhatsApp. Exige checkbox de consentimento, texto de privacidade novo e prazo de retenção. | Gratuito nos planos iniciais |
| Qualificação e status | Coluna de status (novo, conversando, proposta, fechado, perdido) e pontuação com as mesmas regras da demonstração de qualificação. | Incluído acima |
| Prevenção de spam no envio ao servidor | Campo isca (já existe), Cloudflare Turnstile e limite por IP no Worker. | Gratuito |
| Eventos de conversão | GA4 ou Cloudflare Web Analytics; Pixel da Meta só com banner de consentimento. Os eventos já são disparados em `window.dataLayer`. | Gratuito |
| Integração com CRM | Webhook do Worker para o CRM escolhido (HubSpot gratuito, por exemplo). | Gratuito a pago, conforme o CRM |
| Propostas e aceite de escopo | Página de proposta gerada a partir de um JSON, com botão de aceite que registra data e IP. | Gratuito |
| Pagamento de entrada | Stripe Payment Links (cartão) e Pix com QR Code, como no Kit Reta Final. | Taxa por transação do Stripe |
| Contratos digitais | Ferramenta de assinatura eletrônica de terceiros. | Pago por envelope ou mensalidade |
| Acompanhamento de projeto e manutenção | Página privada por cliente com etapas e um formulário de pedido de ajuste. | Gratuito a baixo |
| Cobrança recorrente | Assinaturas do Stripe para os planos mensais de `src/config/servicos.json → recorrentes`. | Taxa por transação |
| Área administrativa | Só depois de existir registro de oportunidades; antes disso não há o que administrar. | — |

## Custos operacionais de hoje

- Hospedagem: GitHub Pages, gratuito.
- Domínio próprio (opcional): cerca de R$ 40 por ano para `.com.br` no Registro.br.
- Formulário, demonstrações e eventos: sem custo, sem serviço externo.
- Tráfego pago: à parte, ver o plano de anúncios.
