// Cookie consent for Google Tag Manager (GTM-M9C3MJDZ), Consent Mode v2.
// Everything is denied by default (set inline in <head> by scripts/analytics.ts); this banner asks
// once, keeps the answer 6 months (CNIL guidance), and reopens from any [data-consent-open] link
// (every footer's "Cookie settings", src/legal.ts) or #cookies. Declining, first or later, also
// deletes the _ga cookies Google Analytics set. Escape closes the banner without recording a choice.
(() => {
  const KEY = 'du-consent', MAX = 182 * 24 * 3600 * 1000;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && Date.now() - v.t < MAX ? v.c : null } catch { return null } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify({ c, t: Date.now() })) } catch {} };
  // _ga and _ga_<ID>, on this host and on the parent domain GA4 sets them on
  const clearAnalytics = () => {
    const host = location.hostname;
    const domains = ['', host, '.' + host, '.devutils-org.com'];
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) continue;
      for (const d of domains) document.cookie = `${name}=; Max-Age=0; Path=/${d ? '; Domain=' + d : ''}; SameSite=Lax`;
    }
  };
  const apply = (c) => {
    window.gtag && window.gtag('consent', 'update', { analytics_storage: c === 'granted' ? 'granted' : 'denied' });
    if (c !== 'granted') clearAnalytics();
  };
  const fr = (document.documentElement.lang || '').startsWith('fr');
  const T = fr
    ? { text: 'Nous utilisons Google Analytics pour compter les visites, uniquement si vous l’acceptez. Aucune publicité.', more: 'En savoir plus', href: '/fr/privacy/', yes: 'Accepter', no: 'Refuser' }
    : { text: 'We use Google Analytics to count visits, only if you agree. No ads.', more: 'Learn more', href: '/privacy/', yes: 'Accept', no: 'Decline' };

  const css = `
.du-consent{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;margin:0 auto;max-width:560px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;padding:16px 18px;border-radius:16px;border:1px solid #ffffff1f;background:#0b0b10f2;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 20px 60px #0009;color:#e8e6f0;font:14px/1.45 Inter,system-ui,sans-serif}
.du-consent p{margin:0;flex:1 1 260px}
.du-consent a{color:#82e9ff;text-decoration:underline;text-underline-offset:3px}
.du-consent a:hover{color:#fff}
.du-consent .du-row{display:flex;gap:10px;flex:1 1 240px}
.du-consent button{flex:1 1 0;min-width:110px;min-height:40px;padding:9px 16px;border-radius:999px;border:1px solid #82e9ff66;background:#82e9ff14;color:#e8e6f0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.du-consent button:hover{background:#82e9ff26;border-color:#82e9ffaa}
.du-consent :is(a,button):focus-visible{outline:2px solid #82e9ff;outline-offset:3px}
@media (max-width:480px){.du-consent{left:8px;right:8px;bottom:8px;padding:12px 14px;gap:10px;font-size:13px}.du-consent p{flex-basis:100%}.du-consent button{min-width:0}}`;

  let box, back;
  const close = () => {
    if (!box) return;
    box.remove(); box = null;
    document.removeEventListener('keydown', onKey);
    document.body.style.paddingBottom = '';
    if (back && back.isConnected) back.focus();
    back = null;
  };
  // Escape is not consent: it closes the banner and records nothing
  const onKey = (e) => { if (e.key === 'Escape') close() };
  const open = (focus) => {
    if (box) { if (focus) box.querySelector('button').focus(); return }
    if (!document.getElementById('du-consent-style')) {
      const s = document.createElement('style');
      s.id = 'du-consent-style';
      s.textContent = css;
      document.head.append(s);
    }
    box = document.createElement('div');
    box.className = 'du-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'false');
    box.setAttribute('aria-labelledby', 'du-consent-text');
    const p = document.createElement('p');
    p.id = 'du-consent-text';
    p.textContent = T.text + ' ';
    const more = document.createElement('a');
    more.href = T.href;
    more.textContent = T.more;
    p.append(more);
    const btn = (label, c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => { save(c); apply(c); close() });
      return b;
    };
    const row = document.createElement('div');
    row.className = 'du-row';
    row.append(btn(T.no, 'denied'), btn(T.yes, 'granted'));
    box.append(p, row);
    document.body.append(box);
    document.addEventListener('keydown', onKey);
    // keep the end of the page reachable above the banner
    document.body.style.paddingBottom = box.offsetHeight + 24 + 'px';
    if (focus) { back = document.activeElement; box.querySelector('button').focus() }
  };

  const choice = read();
  if (choice) apply(choice); else open(false);
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-consent-open]'); if (a) { e.preventDefault(); open(true) } });
  if (location.hash === '#cookies') open(true);
  window.addEventListener('hashchange', () => { if (location.hash === '#cookies') open(true) });
})();
