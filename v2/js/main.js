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
  const go = (href) => { const el = $(href); if (!el) return; const y = el.getBoundingClientRect().top + scrollY - 70 + (el.matches('.wrap') ? Math.max(0, parseFloat(getComputedStyle(el).paddingTop) - 48) : 70); lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); };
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
  // the hero copy clears out of the falling coin's way
  if (hasGsap && !reduce) gsap.fromTo('.hero__row', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: '6% top', end: '34% top', scrub: true } });
  // backdrop: light drifts and the engraved coin turns a little as you pass
  if (hasGsap && !reduce) $$('.bd [data-drift], .bd [data-turn]').forEach(el => {
    const d = +el.dataset.drift || 0, t = +el.dataset.turn || 0;
    gsap.fromTo(el, { yPercent: -d, rotation: -t }, { yPercent: d, rotation: t, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // progress rail (steps aside while the token row slides past the right edge)
  { const tk = $('#tokens'), ra = $('.rail'); if (tk && ra) new IntersectionObserver(([e]) => ra.classList.toggle('is-off', e.isIntersecting), { rootMargin: '-50% 0px -49% 0px' }).observe(tk); }
  const rail = $('#railFill');
  if (rail) { const rp = () => { const h = document.documentElement.scrollHeight - innerHeight; rail.style.transform = `scaleY(${h > 0 ? scrollY / h : 0})`; }; addEventListener('scroll', rp, { passive: true }); rp(); }
  // reveals
  const rv = $$('.p, .supply__p, .play, .card, .film, .diff__list li, .trace > a, .faq details, .end__p, .end .hero__cta');
  if (hasGsap && !reduce) {
    rv.forEach(el => gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  }

  // ---- waterlines: a real spring line. The coin hits it, the cursor stirs it ----
  window.__water = {};
  $$('canvas[data-water]').forEach(c => {
    const g = c.getContext('2d'), N = 180, y = new Float32Array(N), v = new Float32Array(N); let w = 0, h = 0, on = false, t = 0, last = 0, acc = 0;
    const inv = c.dataset.water === 'end', pool = c.dataset.water === 'swap';
    const size = () => { const d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const step = () => { t += 1 / 60; for (let i = 0; i < N; i++) { const l = y[Math.max(0, i - 1)], r = y[Math.min(N - 1, i + 1)]; v[i] += (l + r - 2 * y[i]) * .22 - y[i] * .0045; v[i] *= .982; } for (let i = 0; i < N; i++) y[i] += v[i]; };
    const at = i => h / 2 + y[i] + Math.sin(i * .11 + t * .9) * .9 + Math.sin(i * .043 - t * .6) * 1.3;
    const draw = () => {
      g.clearRect(0, 0, w, h); const dx = w / (N - 1), p = new Path2D(); p.moveTo(0, at(0));
      for (let i = 1; i < N; i++) { const mx = (i - .5) * dx; p.quadraticCurveTo((i - 1) * dx, at(i - 1), mx, (at(i - 1) + at(i)) / 2); } p.lineTo(w, at(N - 1));
      const f = new Path2D(p); f.lineTo(w, h); f.lineTo(0, h); f.closePath();
      const G = g.createLinearGradient(0, h / 2, 0, h), k = '43,50,61'; G.addColorStop(0, `rgba(${k},.72)`); G.addColorStop(1, `rgba(${k},0)`); if (inv) { const B = g.createLinearGradient(0, h / 2, 0, h); B.addColorStop(0, 'rgba(63,91,234,.86)'); B.addColorStop(.45, 'rgb(63,91,234)'); g.fillStyle = B; } else if (pool) { const B = g.createLinearGradient(0, h / 2, 0, h); B.addColorStop(0, 'rgba(58,92,255,.5)'); B.addColorStop(.35, 'rgba(58,92,255,.2)'); B.addColorStop(1, 'rgba(58,92,255,0)'); g.fillStyle = B; } else g.fillStyle = G; g.fill(f);
      const S = g.createLinearGradient(0, 0, w, 0), s = a => `rgba(226,234,250,${a})`; S.addColorStop(0, s(0)); S.addColorStop(.12, s(.5)); S.addColorStop(.5, s(.85)); S.addColorStop(.88, s(.5)); S.addColorStop(1, s(0));
      g.strokeStyle = S; g.lineWidth = 1.25; g.stroke(p);
    };
    const run = now => { if (!on) return; acc += Math.min(.05, (now - last) / 1000); last = now; while (acc >= 1 / 60) { step(); acc -= 1 / 60; } draw(); if (!reduce) requestAnimationFrame(run); };
    size(); draw(); g.getImageData(0, 0, 1, 1);   // one real draw behind the loader, so the first splash does not wait on the graphics driver
    addEventListener('resize', () => { size(); draw(); });
    new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(run); } }).observe(c);
    const hit = (cx, f) => { const r = c.getBoundingClientRect(), k = (cx - r.left) / w * (N - 1); for (let i = 0; i < N; i++) { const d = (i - k) / (5 * Math.max(1, 1000 / w)); v[i] += f * Math.exp(-d * d) * (w < 760 ? .34 : .62); } };
    let px = null; if (!reduce) addEventListener('pointermove', e => { if (!on) return; const r = c.getBoundingClientRect(), dy = Math.abs(e.clientY - r.top - h / 2); if (dy < 46 && px !== null) hit(e.clientX, Math.max(-1.4, Math.min(1.4, (e.clientX - px) * .03))); px = e.clientX; }, { passive: true });
    window.__water[c.dataset.water] = { hit };
  });

  // ---- tokens: the row slides sideways while the section is held ----
  const tok = $('#tokens'), row = $('#tokRow'), tbar = $('#tokBar');
  if (tok) {
    const cards = $$('.tk', row), texts = cards.map(c => $('.tk__txt', c));
    let off = []; const measure = () => { off = cards.map(c => c.offsetLeft - cards[0].offsetLeft); }; measure(); addEventListener('resize', measure);
    const slide = () => {
      const r = tok.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      const span = Math.max(0, row.scrollWidth - row.parentElement.clientWidth); row.style.transform = `translate3d(${-span * p}px,0,0)`; tbar.style.transform = `scaleX(${.2 + p * .8})`;
      const f = p * (cards.length - 1); cards.forEach((c, i) => c.classList.toggle('is-near', innerWidth > 760 || Math.abs(i - f) < .75));
      // words leaving on the left fade before they are cut, so nothing rests half read at the edge
      texts.forEach((x, i) => { x.style.opacity = innerWidth > 760 ? Math.max(0, Math.min(1, 1 - (span * p - off[i]) / (innerWidth * .16))) : ''; });
    };
    addEventListener('scroll', slide, { passive: true }); addEventListener('resize', slide); slide();
    // keyboard users can still reach every token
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

  // practice swap: constant product with a 0.30% fee. The pool and both balances remember every swap.
  const X0 = 1000, Y0 = 42840, L0 = 100, FEE = .003;
  let X = X0, Y = Y0, wL = L0, wU = 0, busy = false;
  const range = $('#pRange'), pIn = $('#pIn'), pOut = $('#pOut'), btn = $('#pSwap'), done = $('#pDone'), balL = $('#pBalL'), balU = $('#pBalU'), reset = $('#pReset'), flip = $('#flip'), INTRO = done.textContent;
  const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const quote = a => Y - (X * Y) / (X + a * (1 - FEE));
  const fill = () => range.style.setProperty('--f', (range.max > 0 ? range.value / range.max * 100 : 0) + '%');
  const wallet = (l, u) => { balL.textContent = fmt(l, l % 1 ? 1 : 0); balU.textContent = fmt(u); };
  const tell = (k, v) => dispatchEvent(new CustomEvent('argent:swap', { detail: { k, v } }));   // the coins in the pool act it out (coin3d.js)
  function upd() { const a = Math.min(+range.value, wL); pIn.textContent = a; pOut.textContent = fmt(quote(a)); fill(); btn.classList.remove('is-done'); btn.disabled = !a; btn.textContent = a ? 'Swap' : wL ? 'Choose an amount' : 'All swapped'; tell('amount', wL ? a / L0 : -1); }
  function swap() {
    const a = Math.min(+range.value, wL); if (!a || busy) return;
    const q = quote(a), l0 = wL, u0 = wU; busy = true; tell('swap'); range.disabled = true; btn.classList.add('is-busy'); flip.classList.remove('go'); void flip.offsetWidth; flip.classList.add('go');
    const t0 = performance.now(), D = reduce ? 0 : 1000;
    const run = now => {
      const k = D ? Math.min(1, Math.max(0, now - t0) / D) : 1, e = 1 - Math.pow(1 - k, 3); wallet(Math.round((l0 - a * e) * 10) / 10, u0 + q * e);
      if (k < 1) return requestAnimationFrame(run);
      X += a; Y -= q; wL = l0 - a; wU = u0 + q; busy = false; range.disabled = false; range.max = wL; range.value = Math.min(a, wL); reset.hidden = false; wallet(wL, wU); fill();
      btn.classList.remove('is-busy'); btn.classList.add('is-done'); btn.textContent = 'Swapped';
      done.textContent = `You gave ${a} zkLTC and got ${fmt(q)} USDC. That is all a swap is.`; setTimeout(() => { if (!busy) upd(); }, reduce ? 0 : 1300);
    };
    requestAnimationFrame(run);
  }
  range.addEventListener('input', upd); btn.addEventListener('click', swap);
  reset.addEventListener('click', () => { if (busy) return; X = X0; Y = Y0; wL = L0; wU = 0; range.max = L0; range.value = 10; reset.hidden = true; done.textContent = INTRO; wallet(wL, wU); tell('reset'); upd(); btn.focus({ preventScroll: true }); });
  wallet(wL, wU); upd();
})();
