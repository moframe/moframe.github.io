/* One keyboard-accessible control reveals the complete career together. */
document.querySelectorAll('[data-career-toggle]').forEach(button=>{
  const history=document.getElementById(button.getAttribute('aria-controls'));
  const label=button.querySelector('[data-career-label]');
  if(!history||!label)return;
  history.classList.add('is-collapsed');
  button.hidden=false;
  button.addEventListener('click',()=>{
    const expanded=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(expanded));
    history.classList.toggle('is-collapsed',!expanded);
    label.textContent=expanded?label.dataset.closeLabel:label.dataset.openLabel;
  });
});

const mobileServiceLayout = window.matchMedia('(max-width: 740px)');
const reduceServiceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.page-services .offer-details > summary').forEach(summary => {
  const details = summary.parentElement;
  const firstPanel = details.querySelector('.offer-story-panel');
  let returnTop = null;

  summary.addEventListener('click', event => {
    const wasOpen = details.open;
    const initialTop = summary.getBoundingClientRect().top;

    requestAnimationFrame(() => {
      if (event.defaultPrevented || details.open === wasOpen) return;

      const behavior = reduceServiceMotion.matches ? 'instant' : 'smooth';
      if (wasOpen) {
        if (returnTop === null) return;
        const offset = summary.getBoundingClientRect().top - returnTop;
        returnTop = null;
        if (Math.abs(offset) > 1) window.scrollBy({top: offset, behavior});
        return;
      }

      if (!mobileServiceLayout.matches && firstPanel) {
        const panel = firstPanel.getBoundingClientRect();
        if (panel.top >= 0 && panel.bottom <= window.innerHeight) return;
      }

      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
      const scrollMargin = parseFloat(getComputedStyle(summary).scrollMarginBlockStart) || 0;
      if (Math.abs(summary.getBoundingClientRect().top - scrollPadding - scrollMargin) <= 1) return;

      returnTop = initialTop;
      summary.scrollIntoView({
        block: 'start',
        inline: 'nearest',
        behavior,
      });
    });
  });
});
