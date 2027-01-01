// Cinco demonstrações com dados fictícios. Nada aqui envia, salva ou cobra.
import { qualificar } from './qualificacao-core.js';
import { registrar } from './site.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const usada = new Set();
const marcarUso = (id) => { if (!usada.has(id)) { usada.add(id); registrar('demo_usada', { demo: id }); } };

const demos = { catalogo, atendimento, qualificacao, painel, fluxo };
document.querySelectorAll('[data-demo]').forEach((palco) => {
  const f = demos[palco.dataset.demo];
  if (f) { palco.innerHTML = ''; f(palco); }
});

// 1. Catálogo com pedido no WhatsApp
function catalogo(el) {
  const itens = [
    ['Bolo de pote de chocolate', 'Doces', 14, '#6b4a3a'],
    ['Torta de limão inteira', 'Doces', 72, '#e9e2a4'],
    ['Empada de camarão (10 un.)', 'Salgados', 45, '#e0b878'],
    ['Coxinha de frango (25 un.)', 'Salgados', 55, '#d9a25f'],
    ['Suco de cupuaçu 1 L', 'Bebidas', 18, '#efe6cf'],
    ['Açaí 500 ml', 'Bebidas', 22, '#4a2a4a']
  ];
  const qtd = itens.map(() => 0);
  const cats = [...new Set(itens.map((i) => i[1]))];
  let cat = 'Todos';
  el.innerHTML = `
    <h3>Cozinha Exemplo · Belém <span class="mini">(loja fictícia)</span></h3>
    <div class="demo-linha" role="group" aria-label="Categorias">${['Todos', ...cats].map((c) => `<button type="button" class="botao ${c === 'Todos' ? 'botao-contorno' : 'botao-texto'}" data-cat="${c}" aria-pressed="${c === 'Todos'}">${c}</button>`).join('')}</div>
    <div class="produtos"></div>
    <p class="mini" aria-live="polite" data-total>Nenhum item escolhido.</p>
    <p class="mini">Mensagem que chegaria no WhatsApp da loja:</p>
    <pre class="saida" data-saida>Escolha um produto para ver o pedido.</pre>
    <p class="nota">Na versão real, um botão abre o WhatsApp da loja com esta mensagem. Aqui nada é enviado.</p>`;
  const grade = el.querySelector('.produtos');
  const desenhar = () => {
    grade.innerHTML = itens.map((it, i) => (cat === 'Todos' || it[1] === cat) ? `
      <div class="produto"><div class="produto-cor" style="background:${it[3]}" aria-hidden="true"></div>
        <strong>${esc(it[0])}</strong><span class="valor">${brl(it[2])}</span>
        <div class="quantidade"><button type="button" data-menos="${i}" aria-label="Tirar uma unidade de ${esc(it[0])}">−</button><output aria-live="polite" aria-label="Quantidade de ${esc(it[0])}">${qtd[i]}</output><button type="button" data-mais="${i}" aria-label="Adicionar uma unidade de ${esc(it[0])}">+</button></div>
      </div>` : '').join('');
  };
  const atualizar = () => {
    const escolhidos = itens.map((it, i) => [it, qtd[i]]).filter(([, q]) => q > 0);
    const total = escolhidos.reduce((s, [it, q]) => s + it[2] * q, 0);
    el.querySelector('[data-total]').textContent = escolhidos.length ? `${escolhidos.reduce((s, [, q]) => s + q, 0)} itens · total ${brl(total)}` : 'Nenhum item escolhido.';
    el.querySelector('[data-saida]').textContent = escolhidos.length
      ? `Olá! Quero fazer um pedido:\n\n${escolhidos.map(([it, q]) => `${q}x ${it[0]} (${brl(it[2] * q)})`).join('\n')}\n\nTotal: ${brl(total)}\nEntrega ou retirada: a combinar`
      : 'Escolha um produto para ver o pedido.';
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cat) {
      cat = b.dataset.cat;
      el.querySelectorAll('[data-cat]').forEach((x) => { const on = x.dataset.cat === cat; x.setAttribute('aria-pressed', on); x.className = `botao ${on ? 'botao-contorno' : 'botao-texto'}`; });
      desenhar();
      return;
    }
    const i = Number(b.dataset.mais ?? b.dataset.menos);
    if (Number.isNaN(i)) return;
    qtd[i] = Math.max(0, qtd[i] + (b.dataset.mais != null ? 1 : -1));
    b.parentElement.querySelector('output').textContent = qtd[i];
    marcarUso('catalogo');
    atualizar();
  });
  desenhar();
}

// 2. Atendimento assistido por IA (respostas de exemplo escritas à mão, não geradas na hora)
function atendimento(el) {
  const situacoes = {
    preco: ['Oi, quanto tá o preenchimento labial?', [
      ['Suave', 'Oi! Que bom que você chamou. O valor depende do volume e do resultado que você quer, por isso a gente começa com uma avaliação. Posso te contar como ela funciona?'],
      ['Consultiva', 'Oi! O preenchimento não tem preço único: muda conforme a quantidade de produto e o objetivo. Você busca algo mais natural ou mais marcado? Com isso te passo uma faixa.'],
      ['Fechamento', 'Oi! A avaliação é sem compromisso e já sai com o valor exato para você. Tenho horário quinta às 15h ou sexta às 10h. Qual fica melhor?']
    ]],
    caro: ['Achei caro, vi mais barato em outro lugar.', [
      ['Suave', 'Entendo, faz sentido comparar. Posso te explicar o que está incluído aqui, como o retorno de revisão, para você decidir com calma?'],
      ['Consultiva', 'Obrigada por contar. Vale comparar produto, profissional e retorno incluído, porque isso muda o preço. Quer que eu detalhe o nosso?'],
      ['Fechamento', 'Entendo! Este mês temos parcelamento no cartão. Se quiser, já reservo um horário de avaliação para você ver tudo pessoalmente.']
    ]],
    sumiu: ['(a cliente não responde há 3 dias depois do orçamento)', [
      ['Suave', 'Oi! Passando só para saber se ficou alguma dúvida sobre o orçamento. Fico à disposição.'],
      ['Consultiva', 'Oi! Lembrei de você porque abriram horários na próxima semana. Quer que eu explique alguma parte do procedimento?'],
      ['Fechamento', 'Oi! Tenho um horário livre na terça às 16h. Quer que eu reserve para a sua avaliação?']
    ]]
  };
  const proibidas = [['garant', 'promessa de resultado'], ['100%', 'promessa de resultado'], ['sem risco', 'promessa de segurança absoluta'], ['sem dor', 'promessa sobre efeito'], ['diagnóstic', 'diagnóstico por mensagem'], ['cura', 'promessa de cura'], ['definitivo', 'promessa de resultado permanente']];
  el.innerHTML = `
    <h3>Clínica Exemplo <span class="mini">(fictícia)</span></h3>
    <div class="demo-campos">
      <div><label for="at-sit">Mensagem da cliente</label><select id="at-sit">${Object.entries(situacoes).map(([k, [m]]) => `<option value="${k}">${esc(m)}</option>`).join('')}</select></div>
    </div>
    <div class="respostas" aria-live="polite"></div>
    <h3 style="margin-top:24px">Teste a checagem de segurança</h3>
    <label for="at-texto">Escreva uma resposta</label>
    <input id="at-texto" value="Resultado garantido em 7 dias!">
    <div data-checagem></div>
    <p class="nota">As sugestões acima foram escritas à mão para a demonstração. No LeadBellus elas são geradas por IA a cada mensagem e passam por esta mesma checagem antes de aparecer.</p>`;
  const caixa = el.querySelector('.respostas');
  const mostrar = () => {
    const [, rs] = situacoes[el.querySelector('#at-sit').value];
    caixa.innerHTML = rs.map(([t, r], i) => `<div class="resposta"><p class="mini">${String(i + 1).padStart(2, '0')} · ${t}</p><p>${esc(r)}</p></div>`).join('');
  };
  const checar = () => {
    const txt = el.querySelector('#at-texto').value.toLowerCase();
    const achados = proibidas.filter(([p]) => txt.includes(p));
    el.querySelector('[data-checagem]').innerHTML = achados.length
      ? `<p class="bloqueio" role="status">Bloqueada antes de chegar à equipe: ${[...new Set(achados.map((a) => a[1]))].join(', ')}.</p>`
      : `<p class="nota" role="status">Nenhum termo proibido encontrado. Mesmo assim, uma pessoa revisa antes de enviar.</p>`;
  };
  el.querySelector('#at-sit').addEventListener('change', () => { mostrar(); marcarUso('atendimento'); });
  el.querySelector('#at-texto').addEventListener('input', () => { checar(); marcarUso('atendimento'); });
  mostrar(); checar();
}

// 3. Qualificação explicável
function qualificacao(el) {
  const campos = [['nome', 'Nome', 'Ana Souza'], ['empresa', 'Empresa', 'Padaria Ponto Doce'], ['email', 'E-mail', 'ana@pontodoce.com.br'], ['telefone', 'Telefone', '(91) 98888-0000']];
  el.innerHTML = `
    <h3>Novo contato do formulário <span class="mini">(fictício)</span></h3>
    <div class="demo-campos">${campos.map(([id, r, v]) => `<div><label for="q-${id}">${r}</label><input id="q-${id}" data-campo="${id}" value="${esc(v)}"></div>`).join('')}</div>
    <label for="q-mensagem">Mensagem</label>
    <input id="q-mensagem" data-campo="mensagem" value="Quero um orçamento para instalar placas solares, a conta de luz passa de R$ 600.">
    <div class="demo-linha" style="margin-top:14px">
      <button type="button" class="botao botao-texto" data-exemplo="ruim">Exemplo: contato incompleto</button>
      <button type="button" class="botao botao-texto" data-exemplo="curioso">Exemplo: só pesquisando</button>
    </div>
    <div data-resultado aria-live="polite"></div>
    <p class="nota">Versão simplificada em JavaScript das regras do Lead Intelligence. O original é uma biblioteca em Python com testes.</p>`;
  const exemplos = {
    ruim: { nome: '', empresa: '', email: 'ana@', telefone: '123', mensagem: 'oi' },
    curioso: { nome: 'Carlos', empresa: '', email: 'carlos@gmail.com', telefone: '91988880000', mensagem: 'Só pesquisando, só queria saber como funciona.' }
  };
  const ler = () => Object.fromEntries([...el.querySelectorAll('[data-campo]')].map((i) => [i.dataset.campo, i.value]));
  const rotulo = { aceitar: 'Aceitar', revisar: 'Revisar', descartar: 'Descartar' };
  const mostrar = () => {
    const r = qualificar(ler());
    el.querySelector('[data-resultado]').innerHTML = `
      <div class="decisao"><strong>${rotulo[r.decisao]}</strong><span>Pontuação ${r.pontos}/100</span></div>
      <div class="barra-pontos" role="img" aria-label="Pontuação ${r.pontos} de 100"><i style="width:${r.pontos}%"></i></div>
      <ul>${r.motivos.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`;
  };
  el.addEventListener('input', () => { mostrar(); marcarUso('qualificacao'); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-exemplo]');
    if (!b) return;
    const ex = exemplos[b.dataset.exemplo];
    for (const [k, v] of Object.entries(ex)) el.querySelector(`[data-campo="${k}"]`).value = v;
    mostrar(); marcarUso('qualificacao');
  });
  mostrar();
}

// 4. Painel de vendas com dados gerados (sempre os mesmos, de uma semente fixa)
function painel(el) {
  let s = 20261216;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const canais = ['WhatsApp', 'Instagram', 'Site'];
  const produtos = ['Bolo de pote', 'Torta de limão', 'Empada', 'Coxinha', 'Suco', 'Açaí'];
  const precos = [14, 72, 45, 55, 18, 22];
  const vendas = [];
  for (let d = 0; d < 90; d++) {
    const n = 4 + Math.floor(rnd() * 9);
    for (let k = 0; k < n; k++) {
      const p = Math.floor(rnd() * produtos.length);
      const q = 1 + Math.floor(rnd() * 3);
      vendas.push({ dia: d, canal: canais[rnd() < 0.55 ? 0 : rnd() < 0.6 ? 1 : 2], produto: p, valor: precos[p] * q });
    }
  }
  el.innerHTML = `
    <h3>Loja Exemplo · vendas <span class="mini">(dados gerados)</span></h3>
    <div class="demo-campos">
      <div><label for="p-per">Período</label><select id="p-per"><option value="7">Últimos 7 dias</option><option value="30" selected>Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></div>
      <div><label for="p-can">Canal</label><select id="p-can"><option value="">Todos</option>${canais.map((c) => `<option>${c}</option>`).join('')}</select></div>
    </div>
    <div class="kpis" aria-live="polite"></div>
    <p class="mini">Faturamento por produto</p>
    <div class="barras"></div>`;
  const desenhar = () => {
    const per = Number(el.querySelector('#p-per').value);
    const can = el.querySelector('#p-can').value;
    const sel = vendas.filter((v) => v.dia < per && (!can || v.canal === can));
    const total = sel.reduce((a, v) => a + v.valor, 0);
    const porProd = produtos.map((n, i) => [n, sel.filter((v) => v.produto === i).reduce((a, v) => a + v.valor, 0)]).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...porProd.map((p) => p[1]));
    el.querySelector('.kpis').innerHTML = `<div><strong>${brl(total)}</strong><span>faturamento</span></div><div><strong>${sel.length}</strong><span>pedidos</span></div><div><strong>${brl(sel.length ? total / sel.length : 0)}</strong><span>ticket médio</span></div>`;
    el.querySelector('.barras').innerHTML = porProd.map(([n, v]) => `<div class="linha"><span>${n}</span><span class="trilho" role="img" aria-label="${n}: ${brl(v)}"><i style="width:${(v / max) * 100}%"></i></span><span>${brl(v)}</span></div>`).join('');
  };
  el.addEventListener('change', () => { desenhar(); marcarUso('painel'); });
  desenhar();
}

// 5. Automação de um fluxo administrativo
function fluxo(el) {
  const etapas = [
    ['Pedido recebido pelo formulário', 'Pedido nº 1043 · Maria · 2 tortas de limão · entrega sábado'],
    ['Dados conferidos', 'Telefone válido, data disponível na agenda'],
    ['Linha adicionada à planilha de pedidos', '1043 | Maria | 2x Torta de limão | R$ 144,00 | sábado | aguardando sinal'],
    ['Confirmação gerada para o cliente', 'Oi, Maria! Recebemos seu pedido nº 1043. O sinal de R$ 72,00 garante a data.'],
    ['Lembrete agendado', 'Sexta, 18h: lembrar a Maria da entrega de sábado'],
    ['Resumo do dia atualizado', '7 pedidos hoje · R$ 812,00 · 2 aguardando sinal']
  ];
  el.innerHTML = `
    <h3>Pedido de exemplo <span class="mini">(fictício)</span></h3>
    <div class="demo-linha">
      <button type="button" class="botao botao-acao" data-rodar>Processar pedido</button>
      <label class="opcao"><input type="checkbox" data-falha><span>Simular falha na planilha</span></label>
    </div>
    <ol class="etapas-fluxo">${etapas.map(([t]) => `<li>${esc(t)}<small></small></li>`).join('')}</ol>
    <p class="nota" aria-live="polite" data-estado>Toque em Processar pedido para ver cada etapa.</p>`;
  const lis = [...el.querySelectorAll('.etapas-fluxo li')];
  const estado = el.querySelector('[data-estado]');
  const espera = (ms) => new Promise((r) => setTimeout(r, semMovimento ? 0 : ms));
  let rodando = false;
  el.querySelector('[data-rodar]').addEventListener('click', async () => {
    if (rodando) return;
    rodando = true;
    marcarUso('fluxo');
    const falha = el.querySelector('[data-falha]').checked;
    lis.forEach((li) => { li.className = ''; li.querySelector('small').textContent = ''; });
    for (let i = 0; i < etapas.length; i++) {
      lis[i].className = 'atual';
      estado.textContent = `Etapa ${i + 1} de ${etapas.length}: ${etapas[i][0]}.`;
      await espera(650);
      if (falha && i === 2) {
        lis[i].querySelector('small').textContent = 'A planilha não respondeu. Alerta enviado ao responsável; nova tentativa em 5 minutos. O cliente não recebe mensagem até o pedido estar registrado.';
        estado.textContent = 'Fluxo parado com segurança na etapa 3. Ninguém foi avisado por engano.';
        rodando = false;
        return;
      }
      lis[i].className = 'feito';
      lis[i].querySelector('small').textContent = etapas[i][1];
    }
    estado.textContent = 'Pedido processado sem ninguém copiar e colar.';
    rodando = false;
  });
}
