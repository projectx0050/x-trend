/* X-Trend website (Night Studio v3): ink-edge Chrome demo, tools, languages. Product facts checked against
   x-trend origin/main 4c054bb (v1.6.1) and x-trend-backend origin/main 19f687d. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = matchMedia('(max-width: 640px)');

  /* ---------- data ---------- */
  var SHOW = 'site/screens/';
  var TOOLS = [
    { group: 'soc', name: 'Caption Generator', short: 'Caption', desc: 'Captions in the native voice of the platform you pick.', img: 'caption-instagram.webp', h: 1128,
      you: 'opening day for our coffee cart down by the beach', it: 'A warm Instagram caption with a hook, a question and six hashtags.' },
    { group: 'soc', name: 'Platform Rewriter', short: 'Rewrite', desc: 'Turns one post into the right shape for another platform.', img: 'rewrite-linkedin.webp',
      you: 'we hit 100 orders this week!!! so pumped. thank u to everyone who ordered', it: 'A considered LinkedIn update that keeps every fact and ends with a question.' },
    { group: 'soc', name: 'Hashtag Suggester', short: 'Hashtags', desc: 'Broad and niche hashtags that fit your post.', img: 'hashtags-instagram.webp',
      you: 'easy 15 minute pasta for busy weeknights', it: 'Twelve hashtags, broad and niche, one per line.' },
    { group: 'biz', name: 'Review Responder', short: 'Reviews', desc: 'Public replies to customer reviews, in the tone you choose.', img: 'reviews-friendly.webp',
      you: 'Lovely little cafe! The barista remembered my order… Only downside was the wait at 8am.', it: 'A thank-you that answers both the compliment and the complaint.' },
    { group: 'biz', name: 'Email Tone Fixer', short: 'Email', desc: 'Rewrites your email in a clearer, more professional tone.', img: 'email-professional.webp',
      you: 'hey, still waiting on that invoice payment, its been 3 weeks now', it: 'A polite, clear follow-up you can send as it is.' },
    { group: 'biz', name: 'Proposal Generator', short: 'Proposal', desc: 'A tailored proposal from a job posting and your experience.', img: 'proposal.webp',
      you: 'Need a logo for a small bakery opening in March…', it: 'A short proposal with a plan, your experience and a next step.' }
  ];
  var LANGS = [
    { code: 'en', name: 'English', dir: 'ltr', idea: 'opening day for our coffee cart down by the beach',
      out: 'Opening day. Our little coffee cart is finally parked by the beach, and the first cups pour at 7am. Bring your morning walk past and say hi. ☕🌊', tags: '#coffeecart #beachmornings' },
    { code: 'es', name: 'Español', dir: 'ltr', idea: 'inauguración de nuestro carrito de café en la playa',
      out: 'Hoy es el gran día. Nuestro carrito de café ya está junto a la playa y servimos las primeras tazas desde las 7 de la mañana. Pásate en tu paseo de la mañana y salúdanos. ☕🌊', tags: '#carritodecafé #mañanasdeplaya' },
    { code: 'fr', name: 'Français', dir: 'ltr', idea: 'jour d’ouverture de notre café ambulant au bord de la plage',
      out: 'C’est le grand jour. Notre petit café ambulant est enfin installé au bord de la plage, et les premières tasses sont servies dès 7 h. Passez nous dire bonjour pendant votre balade du matin. ☕🌊', tags: '#caféambulant #matinsàlaplage' },
    { code: 'ar', name: 'العربية', dir: 'rtl', idea: 'يوم افتتاح عربة قهوتنا على الشاطئ',
      out: 'اليوم يوم الافتتاح. عربة قهوتنا الصغيرة وصلت أخيرًا إلى الشاطئ، وأول الأكواب من الساعة السابعة صباحًا. مرّوا علينا في نزهتكم الصباحية وتعالوا سلّموا علينا. ☕🌊', tags: '#عربة_قهوة #صباح_البحر' },
    { code: 'ja', name: '日本語', dir: 'ltr', idea: 'ビーチのコーヒーカート、オープン初日',
      out: 'いよいよ本日オープン！小さなコーヒーカートが、ついにビーチにやってきました。朝7時から営業します。朝のお散歩ついでに、ぜひ声をかけてくださいね。☕🌊', tags: '#コーヒーカート #朝の海' }
  ];

  /* ---------- nav ---------- */
  var navWrap = document.querySelector('.nav-wrap');
  addEventListener('scroll', function () { navWrap.classList.toggle('scrolled', scrollY > 20); }, { passive: true });

  /* ---------- cursor light: 170px, behind content, fine pointers, motion allowed ---------- */
  var glow = $('glow'), hero = document.querySelector('.hero');
  if (matchMedia('(pointer: fine)').matches) {
    var gx = 0, gy = 0, queued = false;
    hero.addEventListener('pointermove', function (e) {
      if (reduced.matches) return;
      var r = hero.getBoundingClientRect(); gx = e.clientX - r.left; gy = e.clientY - r.top;
      glow.classList.toggle('on', !e.target.closest('a, button'));
      if (!queued) { queued = true; requestAnimationFrame(function () { glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)'; queued = false; }); }
    });
    hero.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
  }

  /* ---------- the ink-edge Chrome demo ---------- */
  var v = $('loop'), frame = $('frame'), still = $('still'), ink = $('ink'), pauseBtn = $('loop-pause');
  var steps = [].slice.call(document.querySelectorAll('#steps li'));
  var userPaused = reduced.matches, inView = false, set = null;

  function sources() { return (phone.matches ? v.dataset.phone : v.dataset.desktop).split('|'); }
  var loaded = null; // which source set the video element currently holds
  function choose(load) {
    var s = sources();
    if (set !== s[0]) { set = s[0]; v.poster = s[2]; still.src = s[3]; }
    if (load && loaded !== s[0]) { loaded = s[0]; v.src = v.canPlayType('video/webm; codecs="vp9"') ? s[0] : s[1]; v.load(); }
  }
  function sync() {
    pauseBtn.setAttribute('aria-pressed', String(userPaused)); // fixed label; pressed = paused
    ink.classList.toggle('paused', userPaused || !inView || document.hidden);
    frame.classList.toggle('show-still', userPaused && reduced.matches && v.currentTime === 0);
    if (!userPaused && inView && !document.hidden) {
      choose(true);
      var p = v.play(); if (p) p.catch(function () {});
    } else v.pause();
  }
  function stepAt(t) {
    steps.forEach(function (li) { li.classList.toggle('on', t >= +li.dataset.s && t < +li.dataset.e); });
  }
  if (reduced.matches) choose(false);
  phone.addEventListener('change', function () { choose(loaded !== null); sync(); });
  pauseBtn.addEventListener('click', function () { userPaused = !userPaused; if (!userPaused) frame.classList.remove('show-still'); sync(); });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', function () { if (reduced.matches) userPaused = true; sync(); });
  if (reduced.matches) frame.classList.add('show-still');
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    var tick = function (now, meta) { stepAt(meta.mediaTime); v.requestVideoFrameCallback(tick); };
    v.requestVideoFrameCallback(tick);
  } else v.addEventListener('timeupdate', function () { stepAt(v.currentTime); });
  v.addEventListener('pause', function () { if (v.currentTime === 0) stepAt(-1); });

  // nothing downloads until the page has loaded and the demo is actually on screen
  function watch() {
    choose(false);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.intersectionRatio >= 0.25;
        if (e.isIntersecting) ink.classList.add('in'); // materialise from the light, once
        sync();
      });
    }, { threshold: [0, 0.25] }).observe(frame);
  }
  if (document.readyState === 'complete') watch(); else addEventListener('load', watch, { once: true });

  /* ---------- full walkthrough dialog ---------- */
  var dlg = $('walk'), walkV = $('walk-video');
  var pausedBeforeWalk = false;
  $('open-walk').addEventListener('click', function () {
    pausedBeforeWalk = userPaused; userPaused = true; sync(); // one moving thing at a time
    walkV.preload = 'metadata';
    dlg.showModal();
    $('close-walk').focus();
  });
  $('close-walk').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { walkV.pause(); userPaused = pausedBeforeWalk; sync(); $('open-walk').focus(); });

  /* ---------- six tools ---------- */
  var list = $('tool-list'), btns = [];
  [['soc', 'Social X-Trend'], ['biz', 'Business X-Trend']].forEach(function (g) {
    var box = document.createElement('div'); box.className = 'tool-group ' + g[0]; box.setAttribute('role', 'presentation');
    var h = document.createElement('h3'); h.textContent = g[1]; h.setAttribute('role', 'presentation'); box.appendChild(h);
    TOOLS.forEach(function (t, i) {
      if (t.group !== g[0]) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tool-btn'; b.id = 'tool-tab-' + i;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tool-panel');
      var n = document.createElement('span'); n.className = 'tn'; n.textContent = t.name;
      var d = document.createElement('span'); d.className = 'td'; d.textContent = t.desc;
      n.id = 'tool-n-' + i; d.id = 'tool-d-' + i;
      b.setAttribute('aria-labelledby', n.id); b.setAttribute('aria-describedby', d.id);
      b.append(n, d);
      b.addEventListener('click', function () { pickTool(i); });
      box.appendChild(b); btns[i] = b;
    });
    list.appendChild(box);
  });
  list.addEventListener('keydown', function (e) {
    var i = btns.indexOf(document.activeElement); if (i < 0) return;
    var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Home') n = -i; if (e.key === 'End') n = btns.length - 1 - i;
    if (n == null) return;
    e.preventDefault(); pickTool((i + n + btns.length) % btns.length); btns[(i + n + btns.length) % btns.length].focus();
  });
  var img = $('tool-img');
  var picked = -1;
  function pickTool(i) {
    var t = TOOLS[i]; picked = i;
    btns.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    $('tool-panel').setAttribute('aria-labelledby', 'tool-tab-' + i);
    img.style.opacity = 0;
    var next = new Image(); next.src = SHOW + t.img;
    next.decode().catch(function () {}).then(function () { if (picked !== i) return; img.src = next.src; img.alt = 'The X-Trend side panel showing ' + t.short + ' with a pre-written sample result.'; img.style.opacity = 1; });
    $('tool-name').textContent = t.name; $('tool-desc').textContent = t.desc;
    $('tool-you').textContent = t.you; $('tool-it').textContent = t.it;
  }
  pickTool(0);

  /* ---------- languages ---------- */
  var pick = $('lang-pick'), card = $('lang-card'), radios = [];
  LANGS.forEach(function (l, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.lang = l.code; b.textContent = l.name;
    b.addEventListener('click', function () { setLang(i); });
    pick.appendChild(b); radios.push(b);
  });
  pick.addEventListener('keydown', function (e) {
    var i = radios.indexOf(document.activeElement), n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (i < 0 || n == null) return;
    e.preventDefault(); var j = (i + n + radios.length) % radios.length; setLang(j); radios[j].focus();
  });
  function setLang(i) {
    var l = LANGS[i];
    radios.forEach(function (b, k) { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    card.classList.toggle('rtl', l.dir === 'rtl');
    [['lc-in', l.idea], ['lc-out', l.out], ['lc-tags', l.tags]].forEach(function (p) { var el = $(p[0]); el.lang = l.code; el.dir = l.dir; el.textContent = p[1]; });
  }
  setLang(0);

  /* ---------- Telegram chat reveals when seen ---------- */
  var chat = $('chat');
  new IntersectionObserver(function (es, io) {
    if (es[0].isIntersecting) { chat.classList.add('in'); io.disconnect(); }
  }, { threshold: 0.4 }).observe(chat);
})();
