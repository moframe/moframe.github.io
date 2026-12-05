(() => {
  'use strict';
  const stage = document.querySelector('[data-scene-stage]');
  const english = document.documentElement.lang === 'en';
  // Category artwork rotates; individual project thumbnails stay fixed.
  const pool = [
    ['assets/short-godzilla-play.png', '怪獣の着ぐるみを着て、瓦礫の街に立つミケちゃん', 'Mikke in a monster costume, standing in a ruined city'],
    ['assets/mike-autumn-archer.png', '紅葉の中で弓を構えるミケちゃん', 'Mikke drawing a bow among autumn leaves'],
    ['assets/water-fight.png', '水鉄砲を持つミケちゃんとボーダー君', 'Mikke and Border with a water blaster'],
    ['assets/digidigi-dance.png', 'スーツ姿で踊るミケちゃんとボーダー君', 'Mikke and Border dancing in suits'],
    ['assets/wingsuit-cabin.png', '赤い照明の機内で、飛び立つ準備をするミケちゃん、ボーダー君、タイハク', 'Mikke, Border and Taihaku getting ready to jump in a red-lit aircraft cabin'],
    ['assets/wingsuit-autumn.png', 'ウイングスーツで奥日光の紅葉を楽しむミケちゃん、ボーダー君、タイハク', 'Mikke, Border and Taihaku enjoying the autumn colors of Oku-Nikko on a wingsuit flight'],
    ['assets/roadrunner.png', 'ロードランナーを追うミケちゃん、ボーダー君、タイハク', 'Mikke, Border and Taihaku chasing a roadrunner'],
    ['assets/hootie-frutti.png', '夕焼けの街で華やかな衣装を着たミケちゃんとボーダー君', 'Mikke and Border in colorful outfits at sunset'],
    ['assets/cream-puff-moment.png', '冷蔵庫のシュークリームを見つめるミケちゃんとボーダー君', 'Mikke and Border looking at cream puffs in the fridge'],
    ['assets/western-high-five.png', '西部劇の街でハイタッチするミケちゃんとボーダー君', 'Mikke and Border sharing a high five in a Western town'],
    ['assets/pulp-dance.png', '夜のレストランで踊るミケちゃんとボーダー君', 'Mikke and Border dancing in a restaurant at night'],
    ['assets/pickup-break.png', '軽トラの荷台で飲み物を楽しむ3人', 'The three friends enjoying drinks on a pickup truck'],
    ['assets/pickup-drive.png', '夕焼けの道を軽トラで走る3人', 'The three friends driving a pickup truck at sunset'],
    ['assets/autumn-toast.png', '紅葉の湖畔で乾杯するミケちゃんたち', 'The friends sharing a toast beside an autumn lake'],
    ['assets/flight-home.png', '飛行機の座席で過ごすミケちゃんたち', 'The friends sharing a moment on a flight'],
    ['assets/moon-viewing.png', '浴衣姿で月見団子を食べる3人', 'The three friends enjoying moon-viewing dumplings in yukata'],
    ['assets/cream-puff-baking.png', '焼き上がるシュークリームを楽しみに待つミケちゃん', 'Mikke eagerly watching cream puffs bake']
  ];
  const cards = ['about', 'services', 'contact']
    .map(name => document.querySelector(`.picture-${name}`));
  const buttons = [...document.querySelectorAll('.scene-selector button')];
  if (cards.some(card => !card) || cards.length * 2 + buttons.length > pool.length) return;
  const key = 'moframe-art-order-v1';
  let previous = [];
  try { previous = JSON.parse(sessionStorage.getItem(key)) || []; } catch { /* Storage is optional. */ }
  const validPrevious = Array.isArray(previous) && previous.length === pool.length &&
    new Set(previous).size === pool.length && previous.every(src => pool.some(item => item[0] === src));
  const order = [...pool];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Rotate the shuffled order until every slot differs from the last visit.
  // A cyclic shift of the previous order is a bounded, guaranteed fallback.
  if (validPrevious) {
    let attempts = 0;
    while (order.some((item, i) => item[0] === previous[i]) && attempts++ < pool.length) {
      order.push(order.shift());
    }
    if (order.some((item, i) => item[0] === previous[i])) {
      order.splice(0, order.length, ...previous.slice(1).concat(previous[0]).map(src => pool.find(item => item[0] === src)));
    }
  }
  try { sessionStorage.setItem(key, JSON.stringify(order.map(item => item[0]))); } catch { /* Still unique without storage. */ }
  const describe = item => item[english ? 2 : 1];
  const assignScene = (element, item) => {
    element.dataset.sceneSrc = item[0];
    element.dataset.sceneAlt = describe(item);
    element.dataset.sceneCaption = describe(item);
  };
  const animationCard = document.querySelector('.picture-animation, .picture-portfolio');
  if (animationCard) {
    const animationPool = [
      ['assets/portfolio-cyber-selected.png', 'サイバー魔導士 — 彼女が企むこと。', 'Cyber Mage — What Is She Planning?'],
      ['assets/portfolio-samurai.png', '侍の戦い — 一対一の剣戟', 'Samurai Duel — One-on-One Sword Action'],
      ['assets/portfolio-sword-dance-painted.png?v=3', '刀で描く、私の世界。', 'Painting My World with a Blade'],
      ['assets/portfolio-psychokinesis.png', 'サイコキネシス・アクション', 'Psychokinesis Action'],
      ['assets/portfolio-parkour-hero.png', 'プレビズからつくる、迫力のパルクール。', 'Parkour Built from Previs'],
      ['assets/portfolio-goldfish-wide.png', '金魚 — 一枚の絵から、動き出す。', 'Goldfish — A Single Image Comes to Life'],
      ['assets/portfolio-moon-rabbit.png', '月夜に描く、和の幻想。', 'A Moonlit Japanese Fantasy']
    ];
    const animationKey = 'moframe-animation-art-v1';
    let lastPair = [];
    try { lastPair = JSON.parse(sessionStorage.getItem(animationKey)) || []; } catch { /* Optional storage. */ }
    const validPair = Array.isArray(lastPair) && lastPair.length === 2 &&
      lastPair.every(src => animationPool.some(item => item[0] === src));
    const candidates = animationPool.filter(item => !validPair || !lastPair.includes(item[0]));
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const [primary, alternate] = candidates;
    animationCard.querySelector('.picture-primary').src = primary[0];
    animationCard.querySelector('.picture-alternate').src = alternate[0];
    assignScene(animationCard, primary);
    try { sessionStorage.setItem(animationKey, JSON.stringify([primary[0], alternate[0]])); } catch { /* Still distinct without storage. */ }
  }
  cards.forEach((card, i) => {
    const primary = order[i * 2];
    const alternate = order[i * 2 + 1];
    card.querySelector('.picture-primary').src = primary[0];
    card.querySelector('.picture-alternate').src = alternate[0];
    assignScene(card, primary);
  });
  buttons.forEach((button, i) => {
    const item = order[cards.length * 2 + i];
    assignScene(button, item);
    button.querySelector('img').src = item[0];
    button.setAttribute('aria-label', english ? `Show: ${describe(item)}` : `${describe(item)}の画像に切り替える`);
    button.setAttribute('aria-pressed', String(i === 0));
  });
  const initial = order[cards.length * 2];
  if (!stage) return; // Keep card rotation even when the entrance shows a film.
  const main = stage.querySelector('.scene-image.is-visible');
  main.src = initial[0];
  main.alt = describe(initial);
  document.querySelector('[data-scene-backdrop]').src = initial[0];
  document.querySelector('[data-scene-halo]').src = initial[0];
  document.querySelector('.scene-caption').textContent = describe(initial);
})();
