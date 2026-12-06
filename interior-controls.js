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
  summary.addEventListener('click', event => {
    if (details.open) return;

    requestAnimationFrame(() => {
      if (event.defaultPrevented || !details.open) return;
      if (!mobileServiceLayout.matches && firstPanel) {
        const panel = firstPanel.getBoundingClientRect();
        if (panel.top >= 0 && panel.bottom <= window.innerHeight) return;
      }
      summary.scrollIntoView({
        block: 'start',
        inline: 'nearest',
        behavior: reduceServiceMotion.matches ? 'instant' : 'smooth',
      });
    });
  });
});
