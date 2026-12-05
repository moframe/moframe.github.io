(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.studio-motion');
  const message = document.querySelector('.studio-message');
  if (!motion) return;
  const sync = () => {
    motion.classList.toggle('is-paused', reduced.matches);
  };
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
