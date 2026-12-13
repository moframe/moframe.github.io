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
  let resumeTime = 0;
  const desktop = {src: video.dataset.src, fallback: video.dataset.fallbackSrc};
  const mobile = {src: video.dataset.mobileSrc, fallback: video.dataset.mobileFallbackSrc};
  let playbackRequested = false;
  video.muted = true;
  video.defaultMuted = true;
  const reelForViewport = () => portrait.matches && mobile.src ? mobile : desktop;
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
    playbackRequested = true;
    const request = ++revision;
    const source = reelForViewport().src;
    if (video.getAttribute('src') !== source) {
      video.src = source;
      if (resumeTime > 0) video.currentTime = resumeTime;
    }
    if (video.ended) video.currentTime = 0;
    try {
      await video.play();
      if (request !== revision) video.pause();
    } catch {
      if (request === revision) status.textContent = english ? 'Tap Play to watch' : '再生ボタンを押してご覧ください';
    }
  };
  const pause = () => { playbackRequested = false; revision++; video.pause(); };
  const stopOffscreenLoad = () => {
    if (!video.hasAttribute('src')) return;
    // Keep a fully buffered clip so replay doesn't cost another download.
    const buffered = video.buffered;
    if (buffered.length === 1 && buffered.start(0) === 0 && buffered.end(0) >= video.duration - .05) return;
    // pause() alone can leave a large range request running behind the previews.
    resumeTime = video.ended ? 0 : video.currentTime;
    video.removeAttribute('src');
    video.load();
    sync();
  };
  portrait.addEventListener('change', () => {
    const resume = !video.paused;
    const loaded = video.hasAttribute('src');
    pause();
    resumeTime = 0;
    syncPoster();
    if (loaded) {
      video.src = reelForViewport().src;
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
  video.addEventListener('ended', () => { playbackRequested = false; video.currentTime = 0; video.muted = true; sync(); });
  video.addEventListener('error', () => {
    if (!video.hasAttribute('src')) return;
    // Retry the matching GitHub copy once, independently for each orientation.
    const reel = reelForViewport();
    if (reel.fallback && reel.src !== reel.fallback && video.getAttribute('src') === reel.src) {
      reel.src = reel.fallback;
      if (video.readyState) resumeTime = video.currentTime;
      if (playbackRequested && visible && !document.hidden && !waitingForNotice) start();
      else sync();
      return;
    }
    status.textContent = english ? 'Video unavailable. Please try again.' : '動画を読み込めませんでした。再度お試しください。';
  });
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
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting && entry.intersectionRatio >= .35;
    if (!visible) {
      pause();
      if (!entry.isIntersecting || entry.intersectionRatio === 0) stopOffscreenLoad();
      return;
    }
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
