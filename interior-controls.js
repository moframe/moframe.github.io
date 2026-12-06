const mobileDisclosureLayout = window.matchMedia('(max-width: 740px)');
const reduceDisclosureMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function scrollOnDisclosure(control, firstContent, isOpen, toggle) {
  let returnTop = null;

  control.addEventListener('click', event => {
    const wasOpen = isOpen();
    const initialTop = control.getBoundingClientRect().top;
    toggle?.(!wasOpen);

    // Let the open or closed layout and the browser's scroll anchoring settle first.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (event.defaultPrevented || isOpen() === wasOpen) return;

      const behavior = reduceDisclosureMotion.matches ? 'instant' : 'smooth';
      if (wasOpen) {
        if (returnTop === null) return;
        const offset = control.getBoundingClientRect().top - returnTop;
        returnTop = null;
        if (Math.abs(offset) > 1) window.scrollTo({top: window.scrollY + offset, behavior});
        return;
      }

      if (!mobileDisclosureLayout.matches && firstContent) {
        const content = firstContent.getBoundingClientRect();
        if (content.top >= 0 && content.bottom <= window.innerHeight) return;
      }

      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
      const scrollMargin = parseFloat(getComputedStyle(control).scrollMarginBlockStart) || 0;
      const offset = control.getBoundingClientRect().top - scrollPadding - scrollMargin;
      if (Math.abs(offset) <= 1) return;

      returnTop = initialTop;
      window.scrollTo({top: window.scrollY + offset, behavior});
    }));
  });
}

document.querySelectorAll(':is(.offer-details, .case-details, .about-details) > summary').forEach(summary => {
  const details = summary.parentElement;
  const firstContent = details.querySelector('.offer-story-panel, .case-detail-copy > :first-child, .about-detail-copy > :first-child');
  scrollOnDisclosure(summary, firstContent, () => details.open);
});

document.querySelectorAll('[data-career-toggle]').forEach(button => {
  const history = document.getElementById(button.getAttribute('aria-controls'));
  const label = button.querySelector('[data-career-label]');
  if (!history || !label) return;

  history.classList.add('is-collapsed');
  button.hidden = false;
  scrollOnDisclosure(button, history.firstElementChild, () => button.getAttribute('aria-expanded') === 'true', expanded => {
    button.setAttribute('aria-expanded', String(expanded));
    history.classList.toggle('is-collapsed', !expanded);
    label.textContent = expanded ? label.dataset.closeLabel : label.dataset.openLabel;
  });
});
