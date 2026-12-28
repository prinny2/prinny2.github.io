/* Count at most a visible view and a first control action per load.
   The page ID lives only in memory. The separate referral category expires after 30 minutes in the tab. */
(() => {
  'use strict';
  
  const demos = new Set([
    'source-audit', 'answer-check', 'tool-review', 'clinic-replies', 'webhook-replay',
    'lead-scoring', 'reply-review', 'note-check', 'threshold-lab', 'lead-routing'
  ]);
  const demo = /^\/demos\/([a-z-]+)\/(?:index\.html)?$/.exec(location.pathname)?.[1];
  const main = document.querySelector('main');
  const footer = main?.querySelector('footer');
  if (!demos.has(demo) || !footer || document.getElementById('vf-contact')) return;

  const ref = /^#ref=([A-Z2-9]{12})$/.exec(location.hash)?.[1] || 'direct';
  const pt = document.documentElement.lang.startsWith('pt');
  const endpoint = pt ? 'https://vf-radar-br-a7c3.azurewebsites.net/api/count' : 'https://vf-demo-sensor-a7c3.azurewebsites.net/api/count';
  const copy = pt ? {
    contact: 'Falar com Vinícius sobre esta demo ↗',
    subject: 'Sobre a demo ',
    on: 'Conto visitas e o primeiro uso por link e origem. Seus dados da demo ficam no navegador.',
    off: 'Contagem desativada neste dispositivo.',
    action: 'Desativar', restore: 'Ativar contagem'
  } : {
    contact: 'Email Vinícius about this demo ↗',
    subject: 'About the demo ',
    on: 'I count visits and first actions by link and referral source. Your demo inputs stay in your browser.',
    off: 'Counting is off on this device.',
    action: 'Opt out', restore: 'Enable counting'
  };

  const style = document.createElement('style');
  style.textContent = `
    #vf-contact {display:flex;align-items:center;min-height:44px;margin:20px 0 0;
      font:600 15px/1.45 system-ui,sans-serif;color:var(--green,var(--teal,#006752));
      width:fit-content;max-width:100%;text-decoration:underline;text-underline-offset:4px}
    #vf-usage {display:flex;align-items:center;justify-content:center;gap:12px;
      color:#d8e8e2;background:#11362f;padding:3px 4%;font:13px/1.42 system-ui,sans-serif}
    #vf-usage button {flex-shrink:0;border:0;border-radius:5px;min-height:38px;
      background:transparent;color:#89f3c9;font:inherit;font-weight:650;padding:5px;
      text-decoration:underline;text-underline-offset:3px;cursor:pointer}
    #vf-usage button:hover {background:#ffffff12}
    #vf-usage button:focus-visible,#vf-contact:focus-visible {outline:3px solid #f29950}
    @media (max-width:560px) {#vf-usage {padding-block:7px;gap:6px}}
    @media print {#vf-usage {display:none}}
  `;
  document.head.append(style);
  const contact = document.createElement('a');
  contact.id = 'vf-contact';
  contact.textContent = copy.contact;
  if (demo === 'threshold-lab') contact.style.color = '#82efc9';
  footer.before(contact);

  function updateContact(includeCode) {
    const suffix = includeCode && ref !== 'direct' ? ' [VF-' + ref + ']' : '';
    contact.href = 'mailto:vpaes.freire02@gmail.com?subject=' +
      encodeURIComponent(copy.subject + demo + suffix);
  }
  updateContact(false);

  // Keep local copies, previews, embeds and automated link checks uncounted.
  const preview = /bot\b|crawler|spider|preview|headless|lighthouse|prerender|slurp|facebookexternalhit|whatsapp|skypeuripreview|discordbot|slackbot|safelinks|proofpoint|barracuda|mimecast|urlscan/i;
  function privacyRequested() {
    return navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].includes('1');
  }
  if (location.origin !== 'https://prinny2.github.io' || window.top !== window.self ||
      navigator.webdriver || preview.test(navigator.userAgent) || privacyRequested() ||
      /(?:^|[?&])(?:preview|test|prerender)(?:[=&]|$)/i.test(location.search) ||
      !window.crypto?.randomUUID || !window.fetch || new URL(endpoint).hostname.includes('_')) return;

  const key = 'vf-demo-opt-out';
  let optedOut = false;
  try { optedOut = localStorage.getItem(key) === '1'; } catch { /* tab only */ }
  const usage = document.createElement('div');
  usage.id = 'vf-usage';
  const notice = document.createElement('span');
  notice.setAttribute('role', 'status');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  usage.append(notice, toggle);
  document.body.prepend(usage);

  let id, timer, viewed = false, interacted = false;
  function active() {
    return !optedOut && !privacyRequested() && !document.prerendering &&
      document.visibilityState === 'visible';
  }
  function count(event) {
    if (!active()) return;
    document.dispatchEvent(new CustomEvent('vf-count',{detail:event}));
    id ||= crypto.randomUUID();
    // Never forward URLs, titles, control values, event targets or browser IDs.
    fetch(endpoint, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, redirect: 'error', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ demo, ref, event, id })
    }).catch(() => {}); // A failed count should never block the demo.
  }
  function view() {
    if (viewed || !active()) return;
    viewed = true;
    clearTimeout(timer);
    count('view');
  }
  function schedule() {
    clearTimeout(timer);
    if (!viewed && active()) timer = setTimeout(view, 5000);
  }
  function refresh() {
    document.dispatchEvent(new CustomEvent('vf-preference',{detail:optedOut}));
    notice.textContent = optedOut ? copy.off : copy.on;
    toggle.textContent = optedOut ? copy.restore : copy.action;
    updateContact(!optedOut);
    schedule();
  }
  toggle.addEventListener('click', () => {
    optedOut = !optedOut;
    try {
      if (optedOut) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch { /* A blocked preference store cannot prevent opting out. */ }
    refresh();
  });
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    optedOut = e.newValue === '1';
    refresh();
  });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('prerenderingchange', schedule);

  function onControl(e) {
    if (interacted || !e.isTrusted || !active()) return;
    const control = e.target.closest?.(e.type === 'click' ? 'button' : 'input, select, textarea');
    if (!control || control.closest('footer') || control.matches(':disabled,[readonly],[hidden],#reset,[aria-disabled="true"]') ||
        (control.matches('[aria-pressed="true"]') && !control.matches('#filter,#zoom'))) return;
    interacted = true;
    view();
    count('interact');
  }
  for (const name of ['click', 'input', 'change']) main.addEventListener(name, onControl, true);
  refresh();
})();
