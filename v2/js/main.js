(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  // section videos (the _dark set is baked on the slate tones; the plain set belongs to the retired light theme)
  const asset = p => (window.__media || {})[p] || p; // the single-file copy embeds its media
const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    if (on && !v.src) { const n = `media/${v.dataset.media}_dark`; v.poster = asset(n + '.jpg'); v.src = asset(n + '.mp4'); }
    v._on = on && !reduce;
    if (v._on) { if (!queue.includes(v)) queue.push(v); if (!timer) timer = setTimeout(startNext, 0); } else if (v.src) v.pause();
  }), { rootMargin: '60% 0px' });
  // clips start one at a time, a beat apart: several decoders waking in the same frame is a visible hitch
  const queue = []; let timer = 0;
  function startNext() { const v = queue.shift(); if (v && v._on) v.play().catch(() => {}); timer = queue.length ? setTimeout(startNext, 140) : 0; }
  $$('video[data-media]').forEach(v => vio.observe(v));

  // smooth scroll
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const nav = $('#nav'), sheet = $('#sheet'), menuBtn = $('#menuBtn');
  const go = (href) => { const el = $(href); if (!el) return; const y = el.getBoundingClientRect().top + scrollY - 70 + (el.matches('.ltcq') ? -50 : el.matches('.wrap') ? Math.max(0, parseFloat(getComputedStyle(el).paddingTop) - 48) : 70); lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const h = a.getAttribute('href'); if (h.length < 2) return; e.preventDefault(); setMenu(false); go(h); }));
  const phone = matchMedia('(max-width:760px)');
  function setMenu(open) { if (lenis) lenis[open ? 'stop' : 'start'](); document.documentElement.classList.toggle('is-menu', open); sheet.inert = !open; nav.classList.toggle('is-open', open); sheet.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); sheet.setAttribute('aria-hidden', !open); }
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

  sheet.inert = true; addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', e => e.matches && setMenu(false));

  // phones: the top bar leaves while you read down, the bottom bar holds the way in between the hero and the last call
  const dock = $('#dock'); let lastY = scrollY, turn = scrollY, heroGone = false, endSeen = false;
  const dockSet = () => { const on = phone.matches && heroGone && !endSeen; dock.classList.toggle('is-on', on); dock.inert = !on; };
  new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; dockSet(); }).observe($('.hero__cta'));
  const tail = new Set(), tailIo = new IntersectionObserver(es => { es.forEach(e => tail[e.isIntersecting ? 'add' : 'delete'](e.target)); endSeen = tail.size > 0; dockSet(); }); [$('.end__band'), $('.foot')].forEach(el => tailIo.observe(el)); phone.addEventListener('change', dockSet); dockSet();
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), d = y - lastY; if ((d > 0) !== (lastY > turn)) turn = lastY; lastY = y;
    if (!phone.matches || y < 120 || y - turn < -24) nav.classList.remove('is-away'); else if (y - turn > 24 && !nav.classList.contains('is-open')) nav.classList.add('is-away');
  }, { passive: true });

  // phones: three ways as a swiped row, with dots that follow and can be pressed
  const row = $('.cards'), cardsN = $$('.card'), dots = document.createElement('div'); dots.className = 'dots'; row.after(dots);
  cardsN.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', c.querySelector('h3').textContent); b.appendChild(document.createElement('i')); b.addEventListener('click', () => row.scrollTo({ left: c.offsetLeft - cardsN[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' })); dots.appendChild(b); });
  const mark = () => { const m = row.scrollWidth - row.clientWidth, i = m > 4 ? Math.round(row.scrollLeft / m * (cardsN.length - 1)) : 0; [...dots.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); };
  row.addEventListener('scroll', mark, { passive: true }); mark();

  // nav inverts over the sable chapters
  const darks = $$('.end__blue');
  const navTone = () => { const y = 36, over = darks.find(d => { const r = d.getBoundingClientRect(); return r.top < y && r.bottom > y; }); nav.classList.toggle('is-inv', !!over); nav.classList.toggle('is-band', !!over && over.classList.contains('end__blue')); };
  const navBg = () => nav.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', () => { navTone(); navBg(); }, { passive: true }); navTone(); navBg();

  // split helpers
  const chars = el => { el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(line => `<span class="ln">${line.trim().split(' ').map(w => `<span style="display:inline-block;white-space:nowrap">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ')}</span>`).join(''); };
  const ht = $('.hero__title'); if (ht) chars(ht);
  $$('.hero__title .ln').forEach(l => l.style.display = 'block');

  // text roll on pills and nav links
  $$('.pill, .nav__links a, .sheet a:not(.pill), .foot__cols a').forEach(a => {
    const node = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!node) return;
    const txt = node.textContent.trim(), r = document.createElement('span'); r.className = 'roll'; r.innerHTML = `<span data-t="${txt}">${txt}</span>`;
    a.replaceChild(r, node); if (a.classList.contains('pill')) a.insertBefore(document.createTextNode(''), r);
  });

  // loader: short, waits for fonts + the coin textures, then lifts like a curtain
  const loader = $('#loader'), lbar = $('#loaderBar');
  const intro = () => {
    window.__introGo = true;
    if (!(hasGsap && !reduce)) return;
    gsap.from('.hero__frame', { clipPath: 'inset(14% 10% 14% 10% round 40px)', duration: 1.9, ease: 'expo.out', clearProps: 'clipPath' });
    gsap.from('.hero__title .ch', { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: .018, delay: .35 });
    gsap.from('.hero__side > *', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .7 });
    gsap.from('.nav > *', { y: -16, opacity: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .5 });
  };
  const finish = () => {
    document.documentElement.classList.remove('is-loading');
    if (!loader) return intro();
    if (hasGsap && !reduce) {
      gsap.timeline().to(lbar, { scaleX: 1, duration: .35, ease: 'power2.out' })
        .to('.loader__in', { y: -20, opacity: 0, duration: .5, ease: 'power3.in' })
        .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', onStart: intro, onComplete: () => loader.remove() }, '-=.15');
    } else { loader.remove(); intro(); }
  };
  if (loader && hasGsap && !reduce) {
    const t0 = performance.now(); let shown = 0;
    const wait = () => {
      const fontsOk = !document.fonts || document.fonts.status === 'loaded';
      const ready = fontsOk && (window.__texReady || 0) >= 1 && document.readyState === 'complete';
      const el = performance.now() - t0, goal = ready ? 1 : Math.min(.85, el / 2200);
      shown += (goal - shown) * .12; gsap.set(lbar, { scaleX: shown * .9 });
      if ((ready && el > 700) || el > 5000) finish(); else requestAnimationFrame(wait);
    };
    wait();
  } else finish();

  // headline lines rise out of a mask
  $$('.h2, .end__title').forEach(h => {
    const parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map(p => `<span class="ln"><span>${p.trim()}</span></span>`).join(' ');
  });
  if (hasGsap && !reduce) {
    $$('.h2, .end__title').forEach(h => gsap.from(h.querySelectorAll('.ln > span'), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
  }
  // the box of coins eases back as you leave it
  if (hasGsap && !reduce) gsap.to('.hero__frame', { scale: .95, borderRadius: 34, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // backdrop: light drifts and the engraved coin turns a little as you pass
  if (hasGsap && !reduce) $$('.bd [data-drift], .bd [data-turn]').forEach(el => {
    const d = +el.dataset.drift || 0, t = +el.dataset.turn || 0;
    gsap.fromTo(el, { yPercent: -d, rotation: -t }, { yPercent: d, rotation: t, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // progress rail
  const rail = $('#railFill');
  if (rail) { const rp = () => { const h = document.documentElement.scrollHeight - innerHeight; rail.style.transform = `scaleY(${h > 0 ? scrollY / h : 0})`; }; addEventListener('scroll', rp, { passive: true }); rp(); }
  // reveals
  const rv = $$('.p, .supply__p, .chain li, .ltcq, .tk__txt, .tk__link, .card, .film, .diff__list li, .exp__list li, .faq details, .end__p, .end .hero__cta');
  if (hasGsap && !reduce) {
    rv.forEach(el => gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  }

  // ---- films ----
  const FILMS = window.__films || {}, player = $('#player'), pv = $('#playerV');
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  $$('[data-len]').forEach(b => { const f = FILMS[b.dataset.len]; b.textContent = f ? mmss(f.len) : ''; });
  const ORDER = ['trade', 'earn', 'launch', 'different', 'exp'], NAME = { trade: 'Trade and swap', earn: 'Earn fees', launch: 'Create a pool', different: 'What makes Argent different', exp: 'Our experience' };
  const pT = $('#playerT'), pC = $('#playerC'), pN = $('#playerN'), upright = matchMedia('(max-width:760px) and (orientation:portrait)');
  let next = null;
  function load(k, at = 0) {
    const f = FILMS[k]; if (!f) return; const url = e => asset(`media/film_${k}.${e}`);
    if (pv.dataset.k !== k) {
      pv.dataset.k = k; pv.poster = url('jpg'); pv.src = url('mp4'); pC.replaceChildren(); pC.scrollTop = 0; lit = null;
      const tr = Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: url('vtt') }); pv.replaceChildren(tr);
      tr.addEventListener('load', () => { if (pv.dataset.k !== k) return; pC.replaceChildren(...[...tr.track.cues].map(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.text.replace(/\s+/g, ' '); b._at = c.startTime; b.addEventListener('click', () => { pv.currentTime = c.startTime + .01; pv.play().catch(() => {}); }); return b; })); follow(); });
      pT.textContent = NAME[k]; const at = ORDER.filter(x => FILMS[x]); next = at[(at.indexOf(k) + 1) % at.length];
      pN.querySelector('img').src = asset(`media/film_${next}.jpg`); pN.querySelector('b').textContent = NAME[next]; pN.querySelector('em').textContent = mmss(FILMS[next].len);
    }
    pN.classList.remove('is-up'); words(); pv.currentTime = at; pv.play().catch(() => {});   // straight from the tap: nothing is preloaded, and a start time set early is honoured once it loads
  }
  // the whole script under the film: the line being spoken is lit, and stays near the top unless you are reading ahead
  let held = 0, lit = null; ['touchmove', 'wheel'].forEach(n => pC.addEventListener(n, () => { held = performance.now(); }, { passive: true }));
  function follow() { const L = [...pC.children]; let i = -1; L.forEach((b, k) => { if (b._at <= pv.currentTime + .08) i = k; }); const n = L[Math.max(0, i)]; if (!n || n === lit) return; lit = n; L.forEach((b, k) => { b.className = k === i ? 'is' : k < i ? 'was' : ''; }); if (performance.now() - held > 3500) pC.scrollTo({ top: Math.max(0, n.offsetTop - 22 - (i > 0 ? L[i - 1].offsetHeight : 0)), behavior: reduce ? 'auto' : 'smooth' }); }
  pv.addEventListener('timeupdate', follow); pv.addEventListener('seeked', follow);
  // held upright the words are set large under the film; on its side, or on a desktop, the player's own captions are there if wanted
  function words() { const t = pv.textTracks[0]; if (t) { if (upright.matches) t.mode = 'hidden'; else if (t.mode === 'hidden') t.mode = 'disabled'; } }
  upright.addEventListener('change', words);
  $$('[data-film]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.film, f = FILMS[k]; if (!f) return;
    player.showModal(); document.documentElement.classList.add('is-film'); if (lenis) lenis.stop(); load(k, (f.at || {})[b.dataset.at] || 0);
  }));
  const shut = () => { if (player.open) player.close(); };
  if (player) {
    player.addEventListener('close', () => { pv.pause(); player.style.transform = ''; document.documentElement.classList.remove('is-film'); if (lenis) lenis.start(); });
    $('#playerX').addEventListener('click', shut); player.addEventListener('click', e => { if (e.target === player && !upright.matches) shut(); });
    pN.addEventListener('click', () => load(next));
    pv.addEventListener('ended', () => { if (upright.matches) pN.classList.add('is-up'); else setTimeout(shut, 900); });
    // pull down anywhere but the film itself to put it away
    let y0 = null; const y = e => e.touches[0].clientY;
    player.addEventListener('touchstart', e => { y0 = upright.matches && e.touches.length === 1 && e.target !== pv && !pC.contains(e.target) ? y(e) : null; }, { passive: true });
    player.addEventListener('touchmove', e => { if (y0 !== null) player.style.transform = `translateY(${Math.max(0, y(e) - y0)}px)`; }, { passive: true });
    player.addEventListener('touchend', e => { if (y0 === null) return; const d = e.changedTouches[0].clientY - y0; y0 = null; if (d > 110) shut(); else player.style.transform = ''; });
  }

})();
