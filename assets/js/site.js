// Comportamento comum: menu no celular, origem da visita e eventos de conversão.
import { lerOrigem } from './orcamento-core.js';

const doc = document.documentElement;
doc.classList.remove('no-js');
doc.classList.add('js');

// Menu no celular
const botao = document.querySelector('.menu-botao');
const menu = document.getElementById('menu');
if (botao && menu) {
  botao.addEventListener('click', () => {
    const aberto = botao.getAttribute('aria-expanded') === 'true';
    botao.setAttribute('aria-expanded', String(!aberto));
    menu.classList.toggle('aberto', !aberto);
    botao.textContent = aberto ? 'Menu' : 'Fechar';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { botao.click(); botao.focus(); }
  });
}

// Origem da visita (UTM, gclid, fbclid, site de referência): primeira origem da sessão,
// guardada só no navegador do visitante e usada no resumo do orçamento.
const CHAVE = 'vf_origem';
try {
  if (!sessionStorage.getItem(CHAVE)) {
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
    sessionStorage.setItem(CHAVE, JSON.stringify(lerOrigem(location.search, ref)));
  }
} catch { /* armazenamento indisponível: segue sem origem */ }

export function origemDaVisita() {
  try { return JSON.parse(sessionStorage.getItem(CHAVE) || '{}'); } catch { return {}; }
}

// Eventos. Nenhuma ferramenta de terceiros é carregada por este site.
// Se um dia o Google Analytics ou o Pixel da Meta forem instalados (com consentimento),
// os mesmos eventos passam para eles sem mudar o resto do código.
export function registrar(evento, dados = {}) {
  const pacote = { event: evento, ...dados };
  (window.dataLayer = window.dataLayer || []).push(pacote);
  if (typeof window.gtag === 'function') window.gtag('event', evento, dados);
  if (typeof window.fbq === 'function') {
    if (evento === 'orcamento_enviado') window.fbq('track', 'Lead', dados);
    else window.fbq('trackCustom', evento, dados);
  }
}

document.addEventListener('click', (e) => {
  const alvo = e.target.closest('[data-evento]');
  if (alvo) registrar(alvo.dataset.evento, { local: alvo.dataset.local || '', pagina: location.pathname });
});
