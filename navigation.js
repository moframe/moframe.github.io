(() => {
  'use strict';
  const mobile = matchMedia('(max-width: 740px)');
  const targets = new Set(['map-about', 'map-contact', 'map-client-work', 'map-award', 'map-portfolio', 'map-services']);
  // Leave Back/Forward restoration to the browser, including bfcache restores.
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
  const links = [...document.querySelectorAll('.map-return, .brand, .picture-map a[data-mobile-fragment]')]
    .map(link => ({link, href: link.getAttribute('href')}));
  const updateLinks = () => links.forEach(({link, href}) => {
    const fragment = link.dataset.mobileFragment;
    const hash = fragment ?? (link.classList.contains('map-return') ? link.dataset.mapTarget : 'home-top');
    link.setAttribute('href', mobile.matches && (fragment || hash === 'home-top' || targets.has(hash)) ? `${href}#${hash}` : href);
  });
  updateLinks();
  mobile.addEventListener('change', updateLinks);

  // The new homepage header scrolls away; native anchors need no spacer.
  if (document.body.classList.contains('studio-home')) return;
  const id = location.hash.slice(1);
  const mobileMapReturn = mobile.matches && targets.has(id);
  const desktopCards = new Map([
    ['contact-details', {selector: '.contact-inner', inset: 24}],
    ['about-summary', {selector: '.about-inner', inset: 24}],
    ['bianca', {selector: '.award-card', inset: 64}],
  ]);
  const desktopCard = mobile.matches ? null : desktopCards.get(id);
  if (!mobileMapReturn && !desktopCard) return;
  const anchor = document.getElementById(id);
  // Desktop visitors arrive at the whole card. Mobile links keep their text anchors.
  const target = desktopCard ? anchor?.closest(desktopCard.selector) : anchor;
  const header = document.querySelector('.site-header');
  if (!target || !header) return;
  const spacer = document.createElement('div');
  spacer.setAttribute('aria-hidden', 'true');
  spacer.dataset.mapReturnSpace = '';
  const spacerHost = (desktopCard && document.querySelector('.site-footer')) || document.body;
  spacerHost.append(spacer);
  const layout = () => {
    const offset = desktopCard?.inset ?? (header.getBoundingClientRect().height + 12);
    const desired = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    const pageHeight = desktopCard ? document.body.getBoundingClientRect().bottom + window.scrollY :
      document.documentElement.scrollHeight;
    const baseHeight = pageHeight - spacer.getBoundingClientRect().height;
    // Short pages need enough room after the target for the browser to align it.
    spacer.style.height = `${Math.max(0, Math.ceil(desired + window.innerHeight - baseHeight))}px`;
    return desired;
  };
  layout();
  const backForward = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if (backForward) return;
  let cancelled = false;
  const cancel = () => { cancelled = true; };
  ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(type => window.addEventListener(type, cancel, {passive: true, once: true}));
  const align = () => {
    if (!cancelled && mobile.matches === mobileMapReturn && location.hash.slice(1) === id) {
      window.scrollTo({top: layout(), behavior: 'instant'});
    }
  };
  if (desktopCard) align();
  requestAnimationFrame(align);
  window.addEventListener('pageshow', event => { if (!event.persisted) align(); });
  document.fonts?.ready.then(align);
})();
