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
  function setMenu(open) { nav.classList.toggle('is-open', open); sheet.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); sheet.setAttribute('aria-hidden', !open); }
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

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
  // on narrow screens the falling coin crosses the words, so they clear out of its way
  if (hasGsap && !reduce && innerWidth < 901) gsap.fromTo('.hero__row', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero__row', start: 'top 52%', end: 'top 26%', scrub: true } });
  // backdrop: light drifts and the engraved coin turns a little as you pass
  if (hasGsap && !reduce) $$('.bd [data-drift], .bd [data-turn]').forEach(el => {
    const d = +el.dataset.drift || 0, t = +el.dataset.turn || 0;
    gsap.fromTo(el, { yPercent: -d, rotation: -t }, { yPercent: d, rotation: t, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // progress rail
  const rail = $('#railFill');
  if (rail) { const rp = () => { const h = document.documentElement.scrollHeight - innerHeight; rail.style.transform = `scaleY(${h > 0 ? scrollY / h : 0})`; }; addEventListener('scroll', rp, { passive: true }); rp(); }
  // reveals
  const rv = $$('.p, .supply__p, .chain li, .ltcq, .tk__txt, .tk__link, .card, .film, .diff__list li, .trace > a, .faq details, .end__p, .end .hero__cta');
  if (hasGsap && !reduce) {
    rv.forEach(el => gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  }

  // ---- films ----
  const FILMS = window.__films || {}, player = $('#player'), pv = $('#playerV');
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  $$('[data-len]').forEach(b => { const f = FILMS[b.dataset.len]; b.textContent = f ? mmss(f.len) : ''; });
  $$('[data-film]').forEach(b => b.addEventListener('click', () => {
    const f = FILMS[b.dataset.film]; if (!f) return; const src = asset(`media/film_${b.dataset.film}.mp4`), at = (f.at || {})[b.dataset.at] || 0;
    if (pv.dataset.k !== b.dataset.film) { pv.dataset.k = b.dataset.film; pv.poster = asset(`media/film_${b.dataset.film}.jpg`); pv.src = src; pv.replaceChildren(Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: asset(`media/film_${b.dataset.film}.vtt`) })); }
    player.showModal(); document.documentElement.classList.add('is-film'); if (lenis) lenis.stop();
    pv.currentTime = at; pv.play().catch(() => {});   // straight from the click: nothing is preloaded, and a start time set early is honoured once it loads
  }));
  const shut = () => { if (player.open) player.close(); };
  if (player) {
    player.addEventListener('close', () => { pv.pause(); document.documentElement.classList.remove('is-film'); if (lenis) lenis.start(); });
    $('#playerX').addEventListener('click', shut); player.addEventListener('click', e => { if (e.target === player) shut(); }); pv.addEventListener('ended', () => setTimeout(shut, 900));
  }

})();
