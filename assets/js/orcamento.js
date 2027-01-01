// Formulário de orçamento em etapas. Nada é enviado a servidor: o resumo vai pelo WhatsApp do visitante.
import { validar, montarMensagem, linkWhatsapp, pareceRobo } from './orcamento-core.js';
import { origemDaVisita, registrar } from './site.js';

const form = document.getElementById('orcamento');
if (form) iniciar(form);

function iniciar(form) {
  const numero = form.dataset.whatsapp;
  const etapas = [...form.querySelectorAll('[data-passo]')];
  const indicadores = [...form.querySelectorAll('[data-passo-indicador]')];
  const voltar = form.querySelector('[data-acao="voltar"]');
  const avancar = form.querySelector('[data-acao="avancar"]');
  const anuncio = document.getElementById('passo-anuncio');
  const nomes = {};
  form.querySelectorAll('input[name="tipo"]').forEach((r) => { nomes[r.value] = r.dataset.nome; });
  let atual = 1;
  let iniciado = false;

  // Tipo vindo de um botão "Pedir orçamento" de um serviço (?tipo=site-catalogo)
  const tipoUrl = new URLSearchParams(location.search).get('tipo');
  if (tipoUrl) {
    const r = form.querySelector(`input[name="tipo"][value="${CSS.escape(tipoUrl)}"]`);
    if (r) r.checked = true;
  }

  const dados = () => {
    const fd = new FormData(form);
    return {
      tipo: fd.get('tipo') || '',
      segmento: fd.get('segmento') || '',
      problema: fd.get('problema') || '',
      ferramentas: fd.getAll('ferramentas'),
      prazo: fd.get('prazo') || '',
      investimento: fd.get('investimento') || '',
      nome: fd.get('nome') || '',
      whatsapp: fd.get('whatsapp') || '',
      empresa: fd.get('empresa') || '',
      email: fd.get('email') || '',
      complemento: fd.get('complemento') || '',
      site_url: fd.get('site_url') || ''
    };
  };

  function mostrarErros(erros) {
    form.querySelectorAll('[data-erro]').forEach((p) => { p.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((c) => { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); });
    let primeiro = null;
    for (const [campo, msg] of Object.entries(erros)) {
      const p = form.querySelector(`[data-erro="${campo}"]`);
      if (p) { p.textContent = msg; p.id = `erro-${campo}`; }
      const c = form.querySelector(`[name="${campo}"]`);
      if (c) {
        if (c.type !== 'radio') { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', `erro-${campo}`); }
        primeiro = primeiro || c;
      }
    }
    if (primeiro) primeiro.focus();
  }

  function ir(n) {
    atual = n;
    etapas.forEach((e) => { e.hidden = Number(e.dataset.passo) !== n; });
    indicadores.forEach((i) => {
      const k = Number(i.dataset.passoIndicador);
      i.classList.toggle('feito', k < n);
      if (k === n) i.setAttribute('aria-current', 'step'); else i.removeAttribute('aria-current');
    });
    voltar.hidden = n === 1;
    avancar.hidden = n === 5;
    avancar.textContent = n === 4 ? 'Ver resumo' : 'Continuar';
    anuncio.textContent = n === 5 ? 'Resumo pronto para enviar.' : `Passo ${n} de 4.`;
    const alvo = n === 5 ? document.getElementById('resumo-titulo') : etapas[n - 1].querySelector('legend');
    if (n > 1 && alvo) {
      if (alvo.tabIndex < 0 && alvo.tagName === 'LEGEND') alvo.tabIndex = -1;
      alvo.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  avancar.addEventListener('click', () => {
    if (!iniciado) { iniciado = true; registrar('orcamento_iniciado', { tipo: dados().tipo }); }
    const d = dados();
    const v = validar(d, atual === 3 ? 'nenhuma' : atual);
    if (!v.ok) { mostrarErros(v.erros); return; }
    mostrarErros({});
    if (atual < 4) { ir(atual + 1); return; }
    if (pareceRobo(d)) { ir(1); return; }
    const texto = montarMensagem(d, { nomesTipo: nomes, origem: origemDaVisita() });
    document.getElementById('resumo-texto').textContent = texto;
    document.getElementById('enviar-whatsapp').href = linkWhatsapp(numero, texto);
    registrar('orcamento_resumo', { tipo: d.tipo, investimento: d.investimento });
    ir(5);
  });

  voltar.addEventListener('click', () => ir(Math.max(1, atual - 1)));
  form.querySelector('[data-acao="editar"]').addEventListener('click', () => ir(1));

  document.getElementById('enviar-whatsapp').addEventListener('click', () => {
    const d = dados();
    registrar('orcamento_enviado', { tipo: d.tipo, investimento: d.investimento });
  });

  document.getElementById('copiar').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(document.getElementById('resumo-texto').textContent);
      b.textContent = 'Copiado';
    } catch {
      b.textContent = 'Selecione o texto acima';
    }
  });

  // Enter num campo de texto avança em vez de enviar o formulário
  form.addEventListener('submit', (e) => { e.preventDefault(); if (!avancar.hidden) avancar.click(); });
  ir(1);
}
