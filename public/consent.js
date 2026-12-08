// Cookie consent for Google Tag Manager (GTM-M9C3MJDZ), Consent Mode v2.
// Everything is denied by default (set inline in <head> by scripts/analytics.ts); this banner asks
// once, keeps the answer 6 months (CNIL guidance), and reopens from any [data-consent-open] link
// (every footer's "Cookie settings", src/legal.ts) or #cookies. Declining, first or later, also
// deletes the _ga cookies Google Analytics set. Escape closes the banner without recording a choice.
// The other DevUtils sites load it from https://devutils-org.com (through du-tags.js): its style
// (consent.css) and the privacy page links are taken from the origin this file came from.
(() => {
  const ORIGIN = new URL((document.currentScript && document.currentScript.src) || location.href).origin;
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
  // read when the banner opens: some pages set <html lang> while they render
  const words = () => {
    const fr = (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('fr');
    return fr
      ? { text: 'Nous utilisons Google Analytics pour compter les visites, uniquement si vous l’acceptez. Aucune publicité.', more: 'En savoir plus', href: ORIGIN + '/fr/privacy/', yes: 'Accepter', no: 'Refuser' }
      : { text: 'We use Google Analytics to count visits, only if you agree. No ads.', more: 'Learn more', href: ORIGIN + '/privacy/', yes: 'Accept', no: 'Decline' };
  };

  let box, back, styled;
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
    if (!styled) styled = new Promise((done) => {
      const sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = ORIGIN + '/consent.css';
      sheet.onload = sheet.onerror = done;
      document.head.append(sheet);
    });
    const T = words();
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
      b.addEventListener('click', () => {
        save(c); apply(c); close();
        // tells GTM to send this page view now instead of on the next page
        if (c === 'granted') window.dataLayer && window.dataLayer.push({ event: 'du_consent_granted' });
      });
      return b;
    };
    const row = document.createElement('div');
    row.className = 'du-row';
    row.append(btn(T.no, 'denied'), btn(T.yes, 'granted'));
    box.append(p, row);
    // shown once its style has loaded, so it never flashes unstyled
    const shown = box;
    const show = () => {
      if (box !== shown) return;
      box.hidden = false;
      // keep the end of the page reachable above the banner
      document.body.style.paddingBottom = box.offsetHeight + 24 + 'px';
      if (focus) { back = document.activeElement; box.querySelector('button').focus() }
    };
    box.hidden = true;
    document.body.append(box);
    document.addEventListener('keydown', onKey);
    styled.then(show);
  };

  const choice = read();
  if (choice) apply(choice); else open(false);
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-consent-open]'); if (a) { e.preventDefault(); open(true) } });
  if (location.hash === '#cookies') open(true);
  window.addEventListener('hashchange', () => { if (location.hash === '#cookies') open(true) });
})();
