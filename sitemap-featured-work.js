(() => {
  'use strict';
  const source = new URLSearchParams(location.search).get('from');
  if (source !== 'sitemap' && source !== 'home') return;

  const anchor = location.hash;
  const card = document.getElementById(anchor.slice(1));
  const grid = card?.parentElement;
  if (!card?.matches('.work-card[data-sitemap-work]') || !grid?.matches('.work-grid')) return;

  const image = card.querySelector('.work-image');
  const play = card.querySelector('.sitemap-featured-play');
  if (!image || !play) return;

  const desktop = matchMedia('(min-width: 741px)');
  const originalNext = card.nextSibling;
  const details = [...card.children].filter(child => child !== image);
  const copy = document.createElement('div');
  copy.className = 'sitemap-featured-copy';

  const present = () => {
    if (desktop.matches && !copy.isConnected) {
      copy.append(...details);
      card.append(copy);
      card.classList.add('sitemap-featured-work');
      play.hidden = false;
      grid.prepend(card);
    } else if (!desktop.matches && copy.isConnected) {
      play.hidden = true;
      card.classList.remove('sitemap-featured-work');
      copy.replaceWith(...details);
      grid.insertBefore(card, originalNext);
    }
  };

  present();
  desktop.addEventListener('change', () => {
    const {top, bottom} = card.getBoundingClientRect();
    present();
    if (location.hash === anchor && top < window.innerHeight && bottom > 0) {
      card.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  });

  if (!desktop.matches || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;

  let interrupted = false;
  const interrupt = () => { interrupted = true; };
  for (const type of ['wheel', 'pointerdown', 'touchstart', 'keydown']) {
    window.addEventListener(type, interrupt, {passive: true, once: true});
  }
  const align = () => {
    if (!interrupted && desktop.matches && location.hash === anchor) {
      card.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  };
  align();
  window.addEventListener('pageshow', event => { if (!event.persisted) align(); }, {once: true});
  document.fonts?.ready.then(align);
})();
