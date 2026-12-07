// Cookie consent for Google Tag Manager (GTM-K4PSN427), Consent Mode v2.
// Everything is denied by default (set inline in <head> by scripts/analytics.ts); this banner asks
// once, keeps the answer 6 months (CNIL guidance), and reopens from any [data-consent-open] link or #cookies.
(() => {
  const KEY = 'du-consent', MAX = 182 * 24 * 3600 * 1000;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && Date.now() - v.t < MAX ? v.c : null } catch { return null } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify({ c, t: Date.now() })) } catch {} };
  const apply = (c) => { window.gtag && window.gtag('consent', 'update', { analytics_storage: c === 'granted' ? 'granted' : 'denied' }) };
  const fr = (document.documentElement.lang || '').startsWith('fr');
  const T = fr
    ? { text: 'Nous utilisons Google Analytics pour compter les visites, uniquement si vous l’acceptez. Aucune publicité.', yes: 'Accepter', no: 'Refuser', label: 'Cookies' }
    : { text: 'We use Google Analytics to count visits, only if you agree. No ads.', yes: 'Accept', no: 'Decline', label: 'Cookies' };
  let box;
  const close = () => { box && box.remove(); box = null };
  const open = () => {
    if (box) return;
    box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.label);
    box.style.cssText = 'position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;margin:0 auto;max-width:560px;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;padding:16px 18px;border-radius:16px;border:1px solid #ffffff1f;background:#0b0b10ee;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 20px 60px #0009;color:#e8e6f0;font:14px/1.45 Inter,system-ui,sans-serif';
    const p = document.createElement('p');
    p.style.cssText = 'margin:0;flex:1 1 260px';
    p.textContent = T.text;
    const btn = (label, c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'flex:1 1 0;min-width:110px;padding:9px 16px;border-radius:999px;border:1px solid #82e9ff66;background:#82e9ff14;color:#e8e6f0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer';
      b.addEventListener('click', () => { save(c); apply(c); close() });
      return b;
    };
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;flex:1 1 240px';
    row.append(btn(T.no, 'denied'), btn(T.yes, 'granted'));
    box.append(p, row);
    document.body.append(box);
  };
  const choice = read();
  if (choice) apply(choice); else open();
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-consent-open]'); if (a) { e.preventDefault(); open() } });
  if (location.hash === '#cookies') open();
  window.addEventListener('hashchange', () => { if (location.hash === '#cookies') open() });
})();
