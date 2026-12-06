(() => {
  'use strict';

  const siteToken = '415dfe24fff44f96b756d1932e937350';
  const storageKey = 'moframe-cloudflare-excluded';
  const preferences = document.querySelector('[data-cloudflare-preferences]');

  if (preferences) {
    const exclude = preferences.querySelector('[data-cloudflare-exclude]');
    const resume = preferences.querySelector('[data-cloudflare-resume]');
    const status = preferences.querySelector('[role="status"]');

    function updatePreference(excluded) {
      try {
        if (excluded === true) localStorage.setItem(storageKey, '1');
        if (excluded === false) localStorage.removeItem(storageKey);
        const isExcluded = localStorage.getItem(storageKey) === '1';
        exclude.hidden = isExcluded;
        resume.hidden = !isExcluded;
        status.textContent = isExcluded ? status.dataset.excluded : status.dataset.included;
      } catch {
        status.textContent = status.dataset.unavailable;
      }
    }

    function excludeFromLink() {
      if (location.hash !== '#exclude') return;
      updatePreference(true);
      history.replaceState(history.state, '', location.pathname + location.search);
    }

    exclude.addEventListener('click', () => updatePreference(true));
    resume.addEventListener('click', () => updatePreference(false));
    window.addEventListener('hashchange', excludeFromLink);
    if (location.hash === '#exclude') excludeFromLink();
    else updatePreference();
    return;
  }

  // Only the public site sends data. A browser that cannot read the preference stays excluded.
  if (location.origin !== 'https://moframe.github.io' || !siteToken) return;
  try {
    if (localStorage.getItem(storageKey) === '1') return;
  } catch {
    return;
  }

  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: siteToken});
  document.head.append(beacon);
})();
