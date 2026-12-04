(() => {
  'use strict';
  const english = document.documentElement.lang === 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.studio-motion');
  const toggle = document.querySelector('[data-motion-toggle]');
  const message = document.querySelector('.studio-message');
  if (!motion || !toggle) return;
  let paused = false;
  const sync = () => {
    motion.classList.toggle('is-paused', paused || reduced.matches);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused
      ? (english ? 'Resume moving text' : '文字の動きを再開')
      : (english ? 'Pause moving text' : '文字の動きを止める');
  };
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', sync);
  // Text is visible without JavaScript; animate just once when it enters view.
  if (message && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry=>entry.isIntersecting)) {
        message.classList.add('studio-message-enter');
        observer.disconnect();
      }
    }, {threshold:.2});
    observer.observe(message);
  }
  sync();
})();
