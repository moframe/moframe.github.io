(() => {
  'use strict';
  const video = document.querySelector('#showreel-video');
  if (!video) return;
  const play = document.querySelector('[data-reel-play]');
  const sound = document.querySelector('[data-reel-sound]');
  const status = document.querySelector('[data-reel-status]');
  const remaining = document.querySelector('.showreel-duration');
  const english = document.documentElement.lang === 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-width: 740px) and (orientation: portrait)');
  const connection = navigator.connection;
  const notice = document.querySelector('[data-analytics-banner]');
  let waitingForNotice = Boolean(notice && !notice.hidden);
  let visible = false;
  let attempted = false, revision = 0;
  video.muted = true;
  video.defaultMuted = true;
  const sourceForViewport = () => portrait.matches && video.dataset.mobileSrc ? video.dataset.mobileSrc : video.dataset.src;
  const syncPoster = () => {
    const poster = portrait.matches ? video.dataset.mobilePoster : video.dataset.desktopPoster;
    if (poster) video.poster = poster;
  };
  syncPoster();
  const syncRemaining = () => {
    if (!remaining || !Number.isFinite(video.duration)) return;
    const seconds = Math.max(0, Math.ceil(video.duration - video.currentTime));
    const display = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    remaining.textContent = display;
    remaining.setAttribute('aria-label', english ? `Time remaining ${display}` : `残り時間 ${display}`);
    remaining.title = english ? 'Time remaining' : '残り時間';
  };
  ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked', 'pause'].forEach(event => video.addEventListener(event, syncRemaining));
  const sync = () => {
    syncRemaining();
    play.textContent = video.paused ? (english ? 'Play' : '再生する') : (english ? 'Pause' : '一時停止');
    sound.textContent = video.muted ? (english ? 'Sound on' : '音声オン') : (english ? 'Sound off' : '音声オフ');
    play.toggleAttribute('data-playing', !video.paused);
    play.setAttribute('aria-label', play.textContent);
    sound.setAttribute('aria-label', sound.textContent);
    sound.setAttribute('aria-pressed', String(!video.muted));
    status.textContent = video.muted ? (english ? 'Sound off' : '音声オフ') : (english ? 'Sound on' : '音声オン');
  };
  sync();
  const start = async () => {
    const request = ++revision;
    const source = sourceForViewport();
    if (video.getAttribute('src') !== source) video.src = source;
    if (video.ended) video.currentTime = 0;
    try {
      await video.play();
      if (request !== revision) video.pause();
    } catch {
      if (request === revision) status.textContent = english ? 'Tap Play to watch' : '再生ボタンを押してご覧ください';
    }
  };
  const pause = () => { revision++; video.pause(); };
  portrait.addEventListener('change', () => {
    const resume = !video.paused;
    const loaded = video.hasAttribute('src');
    pause();
    syncPoster();
    if (loaded) {
      video.src = sourceForViewport();
      video.load();
      if (resume && !document.hidden) start();
    }
    sync();
  });
  play.addEventListener('click', () => { attempted = true; if (video.paused) start(); else pause(); });
  sound.addEventListener('click', () => {
    attempted = true;
    video.muted = !video.muted;
    sync();
    if (!video.muted && video.paused) start();
  });
  ['play','pause','ended','volumechange'].forEach(event => video.addEventListener(event, sync));
  video.addEventListener('ended', () => { video.currentTime = 0; video.muted = true; sync(); });
  video.addEventListener('error', () => { status.textContent = english ? 'Video unavailable. Please try again.' : '動画を読み込めませんでした。再度お試しください。'; });
  const tryAutoplay = () => {
    if (attempted || waitingForNotice || !visible || document.hidden || reduced.matches || connection?.saveData) return;
    attempted = true;
    start();
  };

  if (waitingForNotice) {
    play.disabled = true;
    sound.disabled = true;
    const noticeObserver = new MutationObserver(() => {
      if (!notice.hidden) return;
      noticeObserver.disconnect();
      waitingForNotice = false;
      play.disabled = false;
      sound.disabled = false;
      tryAutoplay();
    });
    noticeObserver.observe(notice, {attributeFilter: ['hidden']});
  }

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .35;
    if (!visible) { pause(); return; }
    tryAutoplay();
  }, {threshold:[0,.35]}).observe(video);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      video.muted = true;
    } else {
      tryAutoplay();
    }
  });
  window.addEventListener('pagehide', () => { pause(); video.muted = true; });
  reduced.addEventListener('change', () => { if (reduced.matches) pause(); });
  connection?.addEventListener('change', () => { if (connection.saveData) pause(); });
})();
