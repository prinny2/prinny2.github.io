// Regras do formulário de orçamento, sem DOM: usado pela página e pelos testes.

export const CAMPOS_UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];

export function soDigitos(v) {
  return String(v ?? '').replace(/\D/g, '');
}

// Aceita celular ou fixo brasileiro com DDD, com ou sem +55.
export function telefoneValido(v) {
  let d = soDigitos(v);
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return false;
  if (Number(d.slice(0, 2)) < 11) return false;
  if (d.length === 11 && d[2] !== '9') return false;
  return true;
}

export function emailValido(v) {
  if (!v) return true; // e-mail é opcional
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
}

const limpa = (v, max = 600) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// Valida uma etapa ou o pedido inteiro. Devolve { ok, erros: {campo: mensagem} }.
export function validar(dados, etapa = 'todas') {
  const erros = {};
  const em = (n) => etapa === 'todas' || etapa === n;
  if (em(1) && !dados.tipo) erros.tipo = 'Escolha o tipo de solução, ou “Ainda não sei”.';
  if (em(2)) {
    if (!limpa(dados.segmento)) erros.segmento = 'Diga o ramo do seu negócio.';
    if (limpa(dados.problema).length < 10) erros.problema = 'Conte em uma ou duas frases o que precisa resolver.';
  }
  if (em(4)) {
    if (limpa(dados.nome).length < 2) erros.nome = 'Escreva seu nome.';
    if (!telefoneValido(dados.whatsapp)) erros.whatsapp = 'Confira o WhatsApp, com DDD.';
    if (!emailValido(dados.email)) erros.email = 'Confira o e-mail ou deixe em branco.';
  }
  return { ok: Object.keys(erros).length === 0, erros };
}

// Lê UTMs e identificadores de clique de uma query string.
export function lerOrigem(search = '', referrer = '') {
  const p = new URLSearchParams(search);
  const origem = {};
  for (const k of CAMPOS_UTM) {
    const v = p.get(k);
    if (v) origem[k] = limpa(v, 120);
  }
  if (referrer) {
    try {
      const host = new URL(referrer).hostname;
      if (host) origem.referencia = host;
    } catch { /* referência inválida é ignorada */ }
  }
  return origem;
}

export function descreverOrigem(origem = {}) {
  if (origem.utm_source) {
    return [origem.utm_source, origem.utm_medium, origem.utm_campaign].filter(Boolean).join(' / ');
  }
  if (origem.gclid) return 'Google Ads';
  if (origem.fbclid) return 'Facebook ou Instagram';
  if (origem.referencia) return origem.referencia;
  return 'Acesso direto';
}

// Monta o resumo comercial que vai no WhatsApp.
export function montarMensagem(dados, { nomesTipo = {}, origem = {} } = {}) {
  const tipo = nomesTipo[dados.tipo] || dados.tipo || 'Ainda não sei';
  const linhas = [
    'Olá, Vinícius! Quero um orçamento.',
    '',
    `*Solução:* ${tipo}`,
    `*Segmento:* ${limpa(dados.segmento, 120) || '-'}`,
    `*O que preciso resolver:* ${limpa(dados.problema) || '-'}`,
    `*Ferramentas que uso hoje:* ${(dados.ferramentas || []).map((f) => limpa(f, 60)).join(', ') || '-'}`,
    `*Prazo:* ${limpa(dados.prazo, 60) || '-'}`,
    `*Investimento:* ${limpa(dados.investimento, 60) || '-'}`,
    '',
    `*Nome:* ${limpa(dados.nome, 120)}`,
    `*WhatsApp:* ${limpa(dados.whatsapp, 40)}`
  ];
  if (limpa(dados.empresa)) linhas.push(`*Empresa:* ${limpa(dados.empresa, 120)}`);
  if (limpa(dados.email)) linhas.push(`*E-mail:* ${limpa(dados.email, 120)}`);
  if (limpa(dados.complemento)) linhas.push('', `*Mais informações:* ${limpa(dados.complemento)}`);
  linhas.push('', `_Origem: ${descreverOrigem(origem)}_`);
  return linhas.join('\n');
}

export function linkWhatsapp(numero, texto) {
  return `https://wa.me/${soDigitos(numero)}?text=${encodeURIComponent(texto)}`;
}

// Campo isca para robôs: se vier preenchido, o envio é descartado.
export function pareceRobo(dados) {
  return Boolean(dados.site_url && String(dados.site_url).trim());
}
