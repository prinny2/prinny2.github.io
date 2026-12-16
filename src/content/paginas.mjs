// Conteúdo das páginas comerciais por assunto (SEO local) e das perguntas frequentes.
// Cada página tem texto próprio; preços e prazos vêm de src/config/servicos.json.

export const paginasSeo = [
  {
    slug: 'sites-para-restaurantes',
    titulo: 'Site para restaurante e delivery em Belém com pedido no WhatsApp',
    h1: 'Cardápio online com pedido direto no seu WhatsApp',
    descricao: 'Cardápio digital para restaurantes, cozinhas e delivery de Belém: o cliente monta o pedido no celular e ele chega pronto no WhatsApp, sem comissão por pedido.',
    servico: 'site-catalogo',
    tipoOrcamento: 'site-catalogo',
    intro: 'Quem pede comida quer ver o prato, o preço e mandar o pedido sem esperar resposta. Um cardápio no celular faz isso e manda tudo escrito para o seu WhatsApp.',
    dores: [
      ['Pedido picado na conversa', 'O cliente pergunta prato por prato, a conversa fica longa e alguém erra a quantidade ou o endereço.'],
      ['Comissão em cada pedido', 'Nos aplicativos de entrega, parte de cada venda fica com a plataforma. No seu cardápio, o pedido é direto com você.'],
      ['Cardápio desatualizado', 'Foto antiga no Instagram, preço que já mudou e prato que acabou continuam aparecendo.']
    ],
    comoFunciona: ['O cliente abre o link da bio ou do Google e vê o cardápio por categoria.', 'Escolhe pratos, quantidades e observações, como ponto da carne ou sem cebola.', 'O site monta o pedido e abre o WhatsApp com tudo escrito.', 'Você confirma, combina pagamento e entrega como já faz hoje.'],
    caso: 'ad-gastronomia',
    faq: [
      ['Posso continuar nos aplicativos de entrega?', 'Pode. Muita gente usa o cardápio próprio para clientes que já conhecem a casa e deixa o aplicativo para quem chega por lá.'],
      ['Dá para mudar o preço quando o insumo sobe?', 'Dá. No plano mensal eu troco preços e pratos quando você pedir. Sem o plano, eu explico como pedir a alteração avulsa.'],
      ['Aceita pagamento pelo site?', 'Nesta versão, não: o pagamento fica com você, por Pix ou na entrega. Pagamento online pode ser orçado à parte.']
    ]
  },
  {
    slug: 'sites-para-lojas',
    titulo: 'Site-catálogo para lojas em Belém com pedido no WhatsApp',
    h1: 'Catálogo da sua loja no celular, com pedido no WhatsApp',
    descricao: 'Site-catálogo para lojas de Belém que vendem pelo WhatsApp e Instagram: produtos por categoria, foto e preço, e um botão de pedido em cada produto.',
    servico: 'site-catalogo',
    tipoOrcamento: 'site-catalogo',
    intro: 'Se você passa o dia mandando foto e preço um por um, um catálogo faz esse trabalho e manda para você só quem já sabe o que quer.',
    dores: [
      ['Foto e preço um por um', 'O mesmo cliente pergunta três produtos e você manda nove mensagens.'],
      ['“Chama no direct que eu passo o valor”', 'Esconder o preço afasta quem só queria comparar e fecharia a compra.'],
      ['Instagram como vitrine', 'Os produtos ficam misturados com posts e ninguém acha a categoria que procura.']
    ],
    comoFunciona: ['Você me manda fotos, nomes, preços e as categorias que já usa.', 'Eu monto o catálogo e mando o link para você olhar no celular.', 'Você pede os ajustes e aprova.', 'O link vai para a bio, para o WhatsApp Business e para a ficha do Google.'],
    caso: 'ad-gastronomia',
    faq: [
      ['Não tenho foto profissional. Serve?', 'Serve. Foto de celular com luz do dia funciona, e o catálogo mostra todas no mesmo formato.'],
      ['O site controla o estoque?', 'Não nesta versão. Quando um produto acaba, você me avisa e eu tiro, ou marco como esgotado.'],
      ['Quantos produtos cabem?', 'A entrega inicial vai até 80 produtos. Acima disso, o valor é combinado antes.']
    ]
  },
  {
    slug: 'sites-institucionais',
    titulo: 'Site institucional para empresas e profissionais em Belém',
    h1: 'Um site que explica o que você faz e aparece no Google',
    descricao: 'Site institucional para empresas de serviço e profissionais liberais de Belém: rápido no celular, organizado para a busca local e com contato direto pelo WhatsApp.',
    servico: 'site-institucional',
    tipoOrcamento: 'site-institucional',
    intro: 'Antes de ligar, o cliente procura seu nome no Google. O site é o que ele encontra: precisa abrir rápido, dizer o que você faz e mostrar como falar com você.',
    dores: [
      ['Ninguém acha você no Google', 'Sem site, o Google mostra o concorrente que tem.'],
      ['Site antigo que não abre no celular', 'Texto pequeno, menu que não funciona e foto pesada fazem o cliente voltar para a busca.'],
      ['Informação espalhada', 'Endereço num lugar, telefone em outro, serviços só na cabeça de quem atende.']
    ],
    comoFunciona: ['Uma conversa de 30 minutos para entender seus serviços e seus clientes.', 'Eu escrevo os textos e mando a primeira versão em poucos dias.', 'Você revisa no celular, com duas rodadas de ajustes.', 'O site vai para o seu domínio e a ficha do Google é revisada.'],
    caso: null,
    faq: [
      ['Você garante primeira posição no Google?', 'Não, e ninguém pode garantir. O site sai organizado para a busca local, e o resto depende de concorrência, avaliações e tempo.'],
      ['Preciso ter domínio?', 'Se não tiver, eu ajudo a registrar no seu nome. O domínio .com.br custa cerca de R$ 40 por ano no Registro.br.'],
      ['Posso editar depois?', 'Pode pedir alterações no plano mensal ou avulsas. O código é seu.']
    ]
  },
  {
    slug: 'ia-para-clinicas',
    titulo: 'IA para clínicas: respostas no WhatsApp com revisão da equipe',
    h1: 'Respostas prontas no WhatsApp da sua clínica, com a equipe no controle',
    descricao: 'Atendimento com IA para clínicas de estética e odontologia: a equipe recebe sugestões de resposta no tom da clínica, revisa e envia. Nada sai sozinho.',
    servico: 'atendimento-ia',
    tipoOrcamento: 'atendimento-ia',
    intro: 'A primeira pergunta é quase sempre “quanto custa?”. Quem responde rápido e bem marca a avaliação. Este serviço usa a tecnologia que construí no LeadBellus para a sua equipe responder melhor, não para substituí-la.',
    dores: [
      ['“Quanto custa?” sem retorno', 'A mensagem chega fora do horário e, quando alguém responde, o cliente já marcou em outro lugar.'],
      ['Cada pessoa responde de um jeito', 'O tom muda conforme quem está na recepção, e a clínica perde a voz que construiu.'],
      ['Risco nas palavras', 'Promessa de resultado ou diagnóstico por mensagem são exatamente o que as regras de publicidade da área da saúde não permitem.']
    ],
    comoFunciona: ['Eu configuro o tom, os procedimentos e as respostas que a clínica já usa.', 'A equipe cola a mensagem do cliente e recebe três sugestões.', 'Uma checagem bloqueia promessas proibidas antes de mostrar o texto.', 'Alguém da equipe escolhe, ajusta e envia.'],
    caso: 'leadbellus',
    faq: [
      ['A IA responde sozinha ao paciente?', 'Não. Ela sugere, e uma pessoa da equipe revisa e envia. Isso é regra do serviço.'],
      ['Precisa trocar o número do WhatsApp?', 'Não necessariamente. Dá para usar só o painel de sugestões. A integração com a API oficial do WhatsApp é opcional e tem custo do fornecedor.'],
      ['Quanto custa a IA por mês?', 'Depende do volume de mensagens. Antes de começar, eu estimo esse custo com você, e ele é pago direto ao fornecedor.']
    ]
  },
  {
    slug: 'automacao-empresarial',
    titulo: 'Automação de processos para pequenas empresas em Belém',
    h1: 'Tire do seu dia as tarefas que se repetem toda semana',
    descricao: 'Automação para pequenas empresas: pedidos que vão para a planilha, lembretes no dia certo, relatórios montados sozinhos e alertas quando algo falha.',
    servico: 'automacao-empresarial',
    tipoOrcamento: 'automacao-empresarial',
    intro: 'Se alguém copia o mesmo dado de um lugar para outro toda semana, isso pode ser automático. Eu começo pelo fluxo que mais toma tempo e entrego um de cada vez.',
    dores: [
      ['Copiar e colar', 'O pedido chega por formulário, alguém digita na planilha e depois no sistema.'],
      ['Esquecer de lembrar', 'Cliente que não foi avisado falta na consulta ou atrasa o pagamento.'],
      ['Fechamento na mão', 'No fim do mês, alguém junta números de cinco lugares para saber se deu lucro.']
    ],
    comoFunciona: ['Mapeamos juntos o processo como ele é hoje.', 'Eu proponho um fluxo automático com o que você já usa.', 'O fluxo roda em teste ao lado do processo manual por alguns dias.', 'Com tudo certo, o manual sai e você recebe a documentação.'],
    caso: 'kit-reta-final',
    faq: [
      ['Preciso trocar minhas ferramentas?', 'Na maioria dos casos, não. Começo pelo que você já usa, como planilha, WhatsApp e formulário.'],
      ['E se a automação falhar?', 'Todo fluxo avisa quando falha e tem um jeito documentado de voltar ao manual.'],
      ['Quanto tempo economiza?', 'Depende do processo. No mapeamento eu estimo as horas por semana antes de você decidir.']
    ]
  },
  {
    slug: 'sistemas-personalizados',
    titulo: 'Sistema personalizado para empresas: escopo fechado e código seu',
    h1: 'Um sistema do jeito que o seu negócio funciona',
    descricao: 'Desenvolvimento de sistemas web sob medida para pequenas e médias empresas: escopo escrito antes de começar, testes automáticos e código no seu nome.',
    servico: 'sistema-personalizado',
    tipoOrcamento: 'sistema-personalizado',
    intro: 'Quando planilha e aplicativo pronto não dão conta, um sistema pequeno e bem feito costuma resolver. O segredo é decidir no papel o que entra e o que fica fora antes de escrever código.',
    dores: [
      ['Controle espalhado', 'Parte na planilha, parte no caderno, parte na cabeça de uma pessoa.'],
      ['Aplicativo pronto que quase serve', 'Você paga por funções que não usa e faz gambiarra no que falta.'],
      ['Medo de ficar preso', 'Sistema feito por terceiro em que ninguém mais consegue mexer.']
    ],
    comoFunciona: ['Escopo escrito com telas, regras e o que fica para depois.', 'Entregas parciais para você testar enquanto o sistema cresce.', 'Testes automáticos nas regras que mexem com dinheiro e prazo.', 'Entrega com manual, treinamento e o código no seu nome.'],
    caso: 'leadbellus',
    faq: [
      ['Por que o preço é “a partir de”?', 'Porque o valor final sai do escopo. {preco:sistema-personalizado} cobre um sistema pequeno, com poucas telas e um tipo de usuário.'],
      ['Fica no meu nome?', 'Sim. Código, hospedagem e banco de dados ficam nas suas contas depois do pagamento final.'],
      ['Faz aplicativo para celular?', 'Faço sistema web que funciona bem no celular. Aplicativo de loja é orçado à parte.']
    ]
  },
  {
    slug: 'desenvolvedor-belem',
    titulo: 'Desenvolvedor de software em Belém do Pará',
    h1: 'Desenvolvedor de software em Belém, atendendo todo o Brasil',
    descricao: 'Vinícius Freire, desenvolvedor independente em Belém do Pará: sites, sistemas, automações e IA aplicada para pequenas empresas, com atendimento direto pelo WhatsApp.',
    servico: null,
    tipoOrcamento: '',
    intro: 'Sou de Belém e trabalho sozinho, do banco de dados à página de pagamento. Você fala direto com quem faz, sem agência no meio, e pode me encontrar pessoalmente se preferir.',
    dores: [
      ['Agência cara para um projeto pequeno', 'Reunião, gerente de conta e prazo longo para uma página de cinco seções.'],
      ['Freelancer que some', 'Projeto pago pela metade e ninguém responde.'],
      ['Fornecedor longe', 'Quem não conhece Belém não entende como o seu cliente compra.']
    ],
    comoFunciona: ['Você descreve o que precisa no formulário ou no WhatsApp.', 'Eu respondo em até 1 dia útil com escopo, prazo e preço.', 'Trabalho com entrada e entrega, e você acompanha pelo celular.', 'Depois da entrega, o código e as contas ficam com você.'],
    caso: null,
    faq: [
      ['Atende fora de Belém?', 'Sim. Tudo funciona pelo WhatsApp e por vídeo, para qualquer cidade do Brasil.'],
      ['Emite nota fiscal?', 'Confirme comigo no orçamento como fica a nota para o seu caso.'],
      ['Posso ver projetos seus?', 'Pode. A página de projetos mostra o que fiz, o que está no ar e o que não deu certo.']
    ]
  }
];

export const perguntasFrequentes = [
  ['Quanto custa começar?', 'O menor projeto é a landing page comercial, a partir de {preco:landing-page}. O valor final sai depois de entender o que você precisa, e você recebe o preço fechado antes de pagar qualquer coisa.'],
  ['Como funciona o pagamento?', '{pagamento}'],
  ['Preciso ter CNPJ?', 'Não. Atendo pessoa física e empresa.'],
  ['Quanto tempo leva?', 'Depende do serviço: um site-catálogo fica pronto em {prazo:site-catalogo}; um sistema leva {prazo:sistema-personalizado}. O prazo combinado vai escrito no orçamento.'],
  ['E se eu não gostar?', 'Você aprova antes de pagar a parte final. {ajustes}'],
  ['Depois da entrega, de quem é o site?', '{propriedade}'],
  ['Preciso pagar mensalidade?', 'Não é obrigatório. Os planos mensais existem para quem quer hospedagem, trocas e suporte sem se preocupar; sem plano, o site é seu e você decide onde hospedar.'],
  ['Você usa inteligência artificial nos projetos?', 'Uso quando ela resolve um problema real, como sugerir respostas ou ler documentos. Em todo projeto com IA, uma pessoa revisa o que sai para o cliente final.'],
  ['Atende fora de Belém?', 'Sim. Atendo qualquer cidade do Brasil pelo WhatsApp e por vídeo.'],
  ['O que é a ResonAnza?', 'É minha iniciativa de pesquisa em geociência, separada destes serviços. Saiba mais em resonanza.com.br.']
];

export const etapasContratacao = [
  ['Você descreve', 'Pelo formulário de orçamento ou direto no WhatsApp. Leva poucos minutos.'],
  ['Eu respondo', 'Em até 1 dia útil, com perguntas se faltar algo, ou com escopo, prazo e preço fechado.'],
  ['Você aprova o escopo', 'O que entra, o que fica fora, prazo e forma de pagamento, tudo por escrito.'],
  ['Entrada e início', 'Com a entrada paga, o prazo começa a contar.'],
  ['Prévia e ajustes', 'Você vê no celular e pede os ajustes incluídos.'],
  ['Entrega', 'Com tudo aprovado, você paga a parte final e recebe acesso a tudo.']
];
