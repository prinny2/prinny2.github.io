// Versão simplificada em JavaScript das regras do Lead Intelligence (Python),
// só para a demonstração. Pontuação e limites seguem o scorer.py e o qualifier.py do repositório.

const GENERICOS = new Set(['gmail.com', 'googlemail.com', 'hotmail.com', 'outlook.com', 'live.com', 'msn.com', 'yahoo.com', 'yahoo.com.br', 'ymail.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com', 'bol.com.br', 'uol.com.br']);

export const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
export const telefoneValido = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 13; };
export const emailGenerico = (e) => emailValido(e) && GENERICOS.has(String(e).trim().toLowerCase().split('@')[1]);

function sinais(msg) {
  const m = String(msg || '').toLowerCase();
  return {
    pedido: /(orçamento|orcamento|quanto custa|preço|preco|instalar|contratar|proposta)/.test(m),
    urgente: /(urgente|essa semana|esta semana|logo|o quanto antes)/.test(m),
    curiosidade: /(só curiosidade|so curiosidade|só pesquisando|so pesquisando|apenas pesquisando|só queria saber|so queria saber)/.test(m)
  };
}

export function qualificar(lead) {
  const temContato = emailValido(lead.email) || telefoneValido(lead.telefone);
  const nome = String(lead.nome || '').trim();
  const empresa = String(lead.empresa || '').trim();
  let pontos = 0;
  if (nome) pontos += 12;
  if (empresa) pontos += 18;
  if (emailValido(lead.email)) pontos += 22; else if (lead.email) pontos -= 5;
  if (telefoneValido(lead.telefone)) pontos += 18;
  pontos += temContato ? 10 : -25;
  if (emailGenerico(lead.email)) pontos -= 8;
  const completude = [nome, lead.email, empresa].filter(Boolean).length / 3;
  pontos += Math.round(completude * 20);
  const incompleto = !temContato || (!nome && !empresa);
  pontos = Math.max(0, Math.min(incompleto ? 25 : 100, pontos));

  const motivos = [];
  const s = sinais(lead.mensagem);
  if (incompleto) return { decisao: 'descartar', pontos, motivos: ['Contato incompleto: falta canal válido ou identificação.'] };
  if (pontos <= 32) return { decisao: 'descartar', pontos, motivos: [`Pontuação muito baixa (${pontos}/100).`] };
  if (s.curiosidade) motivos.push('A mensagem sugere só curiosidade: vale educar antes de vender.');
  if (s.pedido || s.urgente) motivos.push('A mensagem pede orçamento ou mostra urgência.');
  if (emailGenerico(lead.email)) motivos.push('E-mail de provedor gratuito, sem domínio da empresa.');
  const forte = pontos >= 72 && completude >= 0.67 && !emailGenerico(lead.email);
  const fraco = pontos < 55 || completude < 0.34 || emailGenerico(lead.email);
  if (forte && !s.curiosidade) { motivos.push('Contato válido, dados completos e pontuação alta: ligar primeiro.'); return { decisao: 'aceitar', pontos, motivos }; }
  if (forte) { motivos.push('Dados bons, mas intenção ainda exploratória.'); return { decisao: 'revisar', pontos, motivos }; }
  if (fraco) { motivos.push('Dados ou pontuação intermediários: completar antes de priorizar.'); return { decisao: 'revisar', pontos, motivos }; }
  motivos.push('Perfil razoável: revisar a mensagem antes de priorizar.');
  return { decisao: 'revisar', pontos, motivos };
}
