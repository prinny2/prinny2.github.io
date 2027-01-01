// Estudos de caso. Cada fato aqui tem uma fonte indicada em `evidencias`.
// Status possíveis: "em-uso" (no ar), "codigo-aberto", "pausado", "encerrado", "pesquisa".
// Ninguém aqui é cliente pagante declarado: não acrescente cliente, depoimento ou faturamento sem prova.
// Verificado em 16/12/2026.

export const projetos = [
  {
    slug: 'leadbellus',
    nome: 'LeadBellus',
    grupo: 'produtos',
    resumo: 'Assistente de vendas com IA para clínicas de estética: transforma a mensagem do cliente em três respostas no tom da clínica, e alguém da equipe escolhe e envia.',
    status: 'pausado',
    statusTexto: 'Publicado em 2026, em pausa desde o fim de 2026, sem clientes pagantes',
    imagem: { src: 'leadbellus-gerador.webp', alt: 'Tela do gerador do LeadBellus: mensagem de uma cliente perguntando o preço do preenchimento labial e três respostas sugeridas, chamadas Suave, Consultiva e Fechamento', w: 1200, h: 566 },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Firestore', 'Stripe', 'OpenAI, Claude e Gemini', 'API do WhatsApp'],
    contexto: 'Clínicas de estética vendem quase tudo pelo WhatsApp. A primeira pergunta costuma ser o preço, e a conversa morre quando a resposta demora ou soa fria.',
    problema: 'A recepção responde dezenas de mensagens parecidas por dia, cada pessoa de um jeito, e objeções como “achei caro” ficam sem resposta. Ao mesmo tempo, a clínica não pode prometer resultado nem fazer diagnóstico por mensagem.',
    solucao: 'Um painel onde a equipe cola a mensagem do cliente, escolhe a situação, o perfil e o tom, e recebe três respostas prontas para revisar. Uma pessoa sempre aperta Enviar: o sistema sugere, não atende sozinho.',
    contribuicao: 'Projeto individual. Fiz o produto inteiro: interface, banco de dados, autenticação, cobrança, integração com o WhatsApp, os textos de orientação da IA, os testes e a implantação.',
    arquitetura: [
      ['Interface', 'Next.js com React e TypeScript, rotas separadas para o site, o painel e as páginas de campanha'],
      ['Contas e dados', 'Login com Clerk ligado ao Firebase; regras do Firestore que deixam a cobrança só no servidor'],
      ['IA', 'OpenAI, depois Claude, depois Gemini: se um fornecedor falha, o próximo responde, com tempo limite e nova tentativa'],
      ['Segurança do texto', 'Lista de expressões proibidas checada depois da geração, como garantia de resultado'],
      ['Cobrança', 'Assinaturas no Stripe com webhooks idempotentes e limite do plano gratuito controlado em transação'],
      ['WhatsApp', 'API oficial do WhatsApp (Meta) ou Z-API: a mensagem entra numa caixa e a resposta é enviada por uma pessoa'],
      ['Implantação', 'Docker atrás do Caddy num servidor de preço fixo, publicado pelo GitHub Actions a cada mudança']
    ],
    decisoes: [
      'Três fornecedores de IA em sequência, para o produto não parar quando um deles cai.',
      'Supervisão humana obrigatória: a IA não envia mensagem a ninguém.',
      'Verificação do texto depois da geração, porque a instrução ao modelo sozinha não impede uma promessa proibida.',
      'Modo de demonstração que roda o app inteiro sem chaves de API, para testar sem custo.'
    ],
    evidencias: [
      ['Código público', 'Repositório leadvitta-app no GitHub, com 50 arquivos de teste e cerca de 570 casos de teste (contagem de 16/12/2026)'],
      ['Telas reais', 'Capturas tiradas do próprio produto, guardadas no repositório'],
      ['Cobrança', 'Integração com o Stripe em modo real e webhooks registrados no código']
    ],
    limitacoes: [
      'Nenhuma clínica pagou pelo produto até hoje: o software funciona, mas a venda não aconteceu.',
      'O site está em pausa desde o fim de 2026.',
      'A lista de expressões proibidas ainda deixa passar casos; ela cresce a cada erro encontrado.'
    ],
    links: [['Código no GitHub', 'https://github.com/prinny2/leadvitta-app'], ['leadbellus.com.br (em pausa)', 'https://www.leadbellus.com.br']],
    demo: 'atendimento',
    servicos: ['atendimento-ia', 'sistema-personalizado']
  },
  {
    slug: 'ad-gastronomia',
    nome: 'AD Gastronomia',
    grupo: 'produtos',
    resumo: 'Site de encomendas de ceia de Natal para uma cozinha de Belém: o cliente monta a ceia pelo cardápio e o pedido chega pronto no WhatsApp.',
    status: 'em-uso',
    statusTexto: 'No ar para o Natal de 2026, feito para o negócio da minha família',
    imagem: { src: 'ad-gastronomia.webp', alt: 'Imagem de divulgação do cardápio de Natal 2026 da AD Gastronomia, com uma travessa de camarão gratinado e o texto Peça no WhatsApp', w: 1200, h: 630 },
    stack: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages', 'WhatsApp'],
    contexto: 'A AD Gastronomia é uma cozinha de família em Belém que faz ceias de Natal sob encomenda. Os pedidos chegavam por conversa, prato por prato.',
    problema: 'Cada cliente perguntava preço, porções e opções de cada prato, e o pedido precisava ser montado na mão numa conversa longa, com risco de erro na data e no ponto da carne.',
    solucao: 'Um cardápio para o celular em que o cliente escolhe pratos, número de pessoas e preferências de cada prato. O site monta o pedido completo e abre o WhatsApp com a mensagem pronta. A confirmação e o sinal de 50% por Pix continuam pela conversa.',
    contribuicao: 'Fiz o site inteiro: estrutura, cardápio, montagem do pedido, textos e publicação no domínio próprio. A cozinha, os pratos e os preços são da AD Gastronomia.',
    arquitetura: [
      ['Cardápio', 'Pratos e preços num arquivo de dados separado do layout'],
      ['Pedido', 'O navegador monta a mensagem com pratos, opções e data, e abre o WhatsApp'],
      ['Celular', 'Instalável na tela inicial, com ícone e manifesto próprios'],
      ['Hospedagem', 'GitHub Pages com domínio próprio, sem mensalidade de servidor']
    ],
    decisoes: [
      'Sem pagamento online: a cozinha confirma data e valor antes de cobrar, porque a agenda é limitada.',
      'Preços mostrados como referência, já que porções acima de 10 pessoas mudam o valor.',
      'Sem servidor nem banco de dados, para o custo mensal ser zero.'
    ],
    evidencias: [
      ['Site no ar', 'adgastronomia.com.br, conferido em 16/12/2026'],
      ['Código', 'Repositório adgastronomiabelem no meu GitHub']
    ],
    limitacoes: [
      'É o negócio da minha família, não um cliente independente.',
      'Não tenho números de pedidos feitos pelo site para mostrar.',
      'O pagamento continua manual, por Pix, depois da conversa.'
    ],
    links: [['adgastronomia.com.br', 'https://adgastronomia.com.br']],
    demo: 'catalogo',
    servicos: ['site-catalogo', 'landing-page']
  },
  {
    slug: 'kit-reta-final',
    nome: 'Kit Reta Final',
    grupo: 'produtos',
    resumo: 'Loja de simulados para dois concursos do Pará, com Pix e cartão, página de amostra grátis e download liberado depois do pagamento no cartão.',
    status: 'encerrado',
    statusTexto: 'Produto próprio, vendido até as provas de 13/12/2026',
    imagem: { src: 'kit-reta-final.webp', alt: 'Imagem de divulgação do Kit Reta Final com os dois kits, ALEPA e Gaspar Vianna, a R$ 19,90 cada', w: 1200, h: 630 },
    stack: ['HTML', 'CSS', 'JavaScript', 'Stripe Payment Links', 'Pix', 'GitHub Pages'],
    contexto: 'Duas provas de concurso no mesmo dia em Belém, com pouco material no formato das bancas. Fiz os simulados para estudar e decidi vendê-los.',
    problema: 'Vender um arquivo digital barato sem pagar plataforma de infoproduto e sem atender cada comprador na mão.',
    solucao: 'Uma página de vendas por prova, com amostra grátis, “ver por dentro”, pagamento por cartão via Stripe com download liberado na hora, e Pix com QR Code e envio do comprovante pelo WhatsApp.',
    contribuicao: 'Projeto individual: escrevi as páginas, montei os simulados com apoio de IA e conferi o gabarito na lei, configurei os pagamentos e publiquei.',
    arquitetura: [
      ['Páginas', 'Uma página por kit, uma página de obrigado e uma de amostra'],
      ['Cartão', 'Link de pagamento do Stripe que leva à página de download depois da aprovação'],
      ['Pix', 'QR Code e código copia e cola gerados para cada kit; entrega pelo WhatsApp após o comprovante'],
      ['Busca', 'Sitemap, robots.txt e imagem de compartilhamento']
    ],
    decisoes: [
      'Stripe Payment Links em vez de plataforma de infoproduto, para não pagar comissão alta num produto de R$ 19,90.',
      'Política de reembolso de 7 dias e correção de gabarito com devolução do valor, escritas na própria página.',
      'Aviso claro de que o material é independente e não é da banca nem do órgão.'
    ],
    evidencias: [
      ['Páginas e código', 'Repositório kit-reta-final no meu GitHub'],
      ['Pagamentos', 'Links do Stripe e códigos Pix presentes nas páginas']
    ],
    limitacoes: [
      'A entrega no Pix depende de conferência manual do comprovante.',
      'Não publico número de vendas aqui.',
      'O produto perdeu a utilidade depois das provas de 13/12/2026.'
    ],
    links: [['Código no GitHub', 'https://github.com/prinny2/kit-reta-final']],
    demo: null,
    servicos: ['landing-page', 'automacao-empresarial']
  },
  {
    slug: 'lead-intelligence',
    nome: 'Lead Intelligence',
    grupo: 'produtos',
    resumo: 'Biblioteca em Python que decide se um contato de vendas deve ser aceito, revisado ou descartado, e explica o motivo de cada decisão.',
    status: 'codigo-aberto',
    statusTexto: 'Código aberto, com API e testes; não está hospedado como serviço',
    imagem: null,
    stack: ['Python', 'FastAPI', 'pytest', 'Docker'],
    contexto: 'Empresas de energia solar recebem muitos contatos por formulário, e boa parte vem incompleta, com e-mail genérico ou sem intenção de compra.',
    problema: 'O vendedor perde tempo ligando para contato inválido e demora a atender quem está pronto para comprar.',
    solucao: 'Regras claras que validam e-mail e telefone, pontuam o contato de 0 a 100 e devolvem uma decisão, aceitar, revisar ou descartar, com a lista de motivos em português.',
    contribuicao: 'Projeto individual: regras, API, testes e documentação de implantação.',
    arquitetura: [
      ['Validação', 'E-mail, telefone, domínio genérico e canal de contato válido'],
      ['Pontuação', 'Soma de critérios de 0 a 100, com teto quando o contato está incompleto'],
      ['Decisão', 'Aceitar, revisar ou descartar, sempre com motivos'],
      ['API', 'FastAPI, pronta para Render, Railway ou Google Cloud']
    ],
    decisoes: [
      'Sem IA no núcleo: regras determinísticas, para a decisão ser auditável e igual toda vez.',
      'Motivos em português em toda decisão, para o vendedor entender e discordar.'
    ],
    evidencias: [
      ['Código público', 'Repositório lead-intelligence, com 22 arquivos de teste e cerca de 250 testes (contagem de 16/12/2026)'],
      ['Licença', 'Código aberto sob licença MIT']
    ],
    limitacoes: [
      'As regras foram pensadas para energia solar no Brasil; outros setores pedem ajuste.',
      'Não há empresa usando em produção que eu possa citar.'
    ],
    links: [['Código no GitHub', 'https://github.com/prinny2/lead-intelligence']],
    demo: 'qualificacao',
    servicos: ['automacao-empresarial', 'integracao-dados']
  },
  {
    slug: 'resonanza',
    nome: 'ResonAnza e Orquestra',
    grupo: 'pesquisa',
    resumo: 'Iniciativa própria de pesquisa: reler décadas de registros públicos de poços de petróleo para mapear água subterrânea perto dos campos em terra no Brasil.',
    status: 'pesquisa',
    statusTexto: 'Fase de estudo, sem clientes pagantes; não é um serviço de desenvolvimento',
    imagem: { src: 'resonanza-acu.webp', alt: 'Mapa do aquífero Açu na bacia Potiguar em grade de 1 km: profundidade do topo, espessura e incerteza, com os 451 poços que têm topo de formação', w: 1600, h: 551 },
    stack: ['Python', 'FastAPI', 'scikit-learn', 'Apple Vision (OCR)', 'Ollama', 'SwiftUI'],
    contexto: 'A ANP publica dados de mais de 31 mil poços. Temperaturas, profundidades e rochas foram medidas para achar petróleo e nunca foram relidas para água ou calor. Boa parte está em PDF escaneado dos anos 1970 a 1990.',
    problema: 'Transformar documentos antigos, tabelas tortas e arquivos de perfil de poço em números confiáveis, sem inventar valor onde o documento não diz.',
    solucao: 'Orquestra, a máquina que faz a leitura: baixa o arquivo público, lê com OCR, extrai os dados com validação, refaz os testes cegos e reconstrói os mapas sozinha, num Mac, com painel no celular.',
    contribuicao: 'Escrevi o software: leitura, banco de dados, correção de temperatura, modelos, testes cegos e a operação da Orquestra. Um geólogo consultor da ResonAnza escolheu os poços de teste com base geológica e informou a litologia; a interpretação geológica é dele.',
    arquitetura: [
      ['Leitura', 'OCR com Apple Vision, guardado por documento para nada ser lido duas vezes'],
      ['Extração', 'Três leitores com um contrato só, validado por schema; campo incerto fica vazio, nunca é adivinhado'],
      ['IA local', 'Modelo de linguagem local (qwen3:8b via Ollama) só para texto sem estrutura, com checagem contra a fonte'],
      ['Ciência', 'Correção de temperatura de fundo de poço por Horner, krigagem com gradient boosting e intervalos de incerteza calibrados'],
      ['Operação', 'Atualização automática depois de cada mudança, verificação de saúde por etapa, backup diário criptografado e painel no celular']
    ],
    decisoes: [
      'Testes cegos com blocos espaciais de 15 km antes de qualquer afirmação.',
      'Rótulo em todo número: medido, estimado ou inferido.',
      'Resultado negativo registrado: a salinidade lida nos perfis ainda não supera a profundidade sozinha.'
    ],
    evidencias: [
      ['Arquitetura pública', 'Repositório resonanza-architecture, com um módulo de correção de Horner e seus testes'],
      ['Números de 08/12/2026', '52.564 documentos lidos de 17.695 poços, 20.521 arquivos de perfil e 156.075 poços de água do SIAGAS'],
      ['Mapa do Açu', 'Erro mediano de 24 m no topo em teste cego; contra estudos publicados, base e espessura erram cerca de 84 m, número publicado como está']
    ],
    limitacoes: [
      'Fase de estudo: não há cliente pagante.',
      'O código principal é privado; a arquitetura é pública.',
      'Longe dos campos de petróleo, onde há poucos poços, o erro do mapa é maior.'
    ],
    links: [['resonanza.com.br', 'https://resonanza.com.br'], ['Arquitetura no GitHub', 'https://github.com/prinny2/resonanza-architecture']],
    demo: null,
    servicos: ['integracao-dados']
  }
];

// Ada: assistente do painel de estudos. Fica fora do site até haver evidência pública
// (repositório, capturas ou documentação) de geração e validação de conteúdo por modelos.
export const projetosEmDocumentacao = [
  { nome: 'Ada', motivo: 'Sem código ou documentação pública para conferir as afirmações sobre validação por modelos e tratamento de divergências.' }
];
