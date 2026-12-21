(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  // theme: light by default, remembered per visitor; ?theme=dark in the link opens it dark
  const root = document.documentElement, vids = $$('video[data-media]');
  const asset = p => (window.__media || {})[p] || p; // the single-file copy embeds its media
  const setTheme = t => {
    root.dataset.theme = t; const dark = t === 'dark';
    vids.forEach(v => { const n = 'media/' + v.dataset.media + (dark ? '_dark' : ''), at = v.currentTime; v.poster = asset(n + '.jpg'); v.src = asset(n + '.mp4'); if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); v.play().catch(() => {}); });
    $('meta[name=theme-color]').content = dark ? '#1d2025' : '#eef0f3';
    $('#themeBtn').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    dispatchEvent(new CustomEvent('argent:theme', { detail: t }));
  };
  setTheme(root.dataset.theme || 'light');
  $('#themeBtn').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('argent-theme', t); } catch (e) {}
    document.startViewTransition && !reduce ? document.startViewTransition(() => setTheme(t)) : setTheme(t);
  });

  // smooth scroll
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const nav = $('#nav'), sheet = $('#sheet'), menuBtn = $('#menuBtn');
  const go = (href) => { const el = $(href); if (!el) return; const y = el.getBoundingClientRect().top + scrollY - 70 + (el.matches('.wrap') ? Math.max(0, parseFloat(getComputedStyle(el).paddingTop) - 28) : 0); lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const h = a.getAttribute('href'); if (h.length < 2) return; e.preventDefault(); setMenu(false); go(h); }));
  function setMenu(open) { nav.classList.toggle('is-open', open); sheet.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); sheet.setAttribute('aria-hidden', !open); }
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

  // nav inverts over the sable chapters
  const darks = $$('.earn, .end__band');
  const navTone = () => { const y = 36, over = darks.find(d => { const r = d.getBoundingClientRect(); return r.top < y && r.bottom > y; }); nav.classList.toggle('is-inv', !!over); nav.classList.toggle('is-band', !!over && over.classList.contains('end__band')); };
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
    gsap.from('.hero__frame', { clipPath: 'inset(14% 10% 14% 10% round 40px)', duration: 1.9, ease: 'expo.out' });
    gsap.from('.hero__title .ch', { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: .018, delay: .35 });
    gsap.from('.hero__side > *', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .7 });
    gsap.from('.nav > *', { y: -16, opacity: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .5 });
    gsap.from('.marks', { opacity: 0, duration: 1.2, delay: 1.4 });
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
    // hero frame eases back as you leave it, like a lens pulling away
    // the frame eases back as you leave it, like a lens pulling away
    gsap.to('.hero__frame', { scale: .94, borderRadius: 34, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.marks span', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '20% top', scrub: true } });
  }
  if (hasGsap && !reduce) {
    // engine: pin it and let scroll drive the hour (desktop)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px) and (min-height: 700px)', () => {
      const tr = ScrollTrigger.create({ trigger: '.engine__grid', start: 'center 53%', end: '+=150%', pin: true, pinSpacing: true, scrub: true, onUpdate: s => { window.__engineP = s.progress; }, onLeave: () => { window.__engineP = 1; }, onLeaveBack: () => { window.__engineP = 0; } });
      return () => { tr.kill(); window.__engineP = undefined; };
    });
  }
  // earn: the halftone grain is lit where the cursor is
  const earn = $('.earn');
  if (earn) earn.addEventListener('pointermove', e => { const r = earn.getBoundingClientRect(); earn.style.setProperty('--mx', (e.clientX - r.left) + 'px'); earn.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  // chain + bento: draw in when seen
  $$('.chain, .bento').forEach(el => new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }), { threshold: .35 }).observe(el));
  // product cards lean toward the cursor
  if (matchMedia('(hover: hover)').matches && !reduce) $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
  // progress rail
  const rail = $('#railFill');
  if (rail) { const rp = () => { const h = document.documentElement.scrollHeight - innerHeight; rail.style.transform = `scaleY(${h > 0 ? scrollY / h : 0})`; }; addEventListener('scroll', rp, { passive: true }); rp(); }
  // reveals
  const rv = $$('.sec-head__p, .p, .ltc__rows li, .deep__in, .card, .viz, .play__card, .pe, .chain li, .nv__card, .bc, .faq details, .supply__notes p, .ratio, .alloc, .facts, .machine__cv, .end__in > *');
  if (hasGsap && !reduce) {
    rv.forEach(el => gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  }

  // statement: words light up with scroll
  const st = $('#storyText');
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const ws = $$('.w', st);
    const light = () => { const r = st.getBoundingClientRect(); const p = (innerHeight * .78 - r.top) / (r.height + innerHeight * .3); const n = Math.round(Math.max(0, Math.min(1, p)) * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); };
    addEventListener('scroll', light, { passive: true }); light();
  }

  // allocation (docs, 9 rows)
  const A = [
    ['LP Emissions Reserve', 40, '33.60B', 'ARG, over 3 years'], ['Protocol Treasury', 20, '16.80B', 'veARG'], ['ARGENT Machine', 19, '15.96B', 'veARG'],
    ['LitVM Strategic', 11, '9.24B', 'veARG'], ['LitVM Foundation', 2, '1.68B', 'veARG'], ['LitVM Stakers', 2, '1.68B', 'ARG'],
    ['Strategic Investors', 2, '1.68B', 'veARG'], ['Founding Liquidity', 2, '1.68B', 'ARG'], ['Market Makers', 2, '1.68B', 'ARG']];
  const LBL = ['LP emissions 40%', 'Treasury 20%', 'Machine 19%', 'LitVM 11%'];
  const bar = $('#allocBar'), rows = $('#allocRows');
  if (bar) {
    bar.innerHTML = A.map((a, i) => `<i style="flex:${a[1]};background:var(--a${i + 1})">${LBL[i] ? `<span style="color:${i < 3 ? 'var(--on-a)' : '#fff'}">${LBL[i]}</span>` : ''}</i>`).join('');
    rows.innerHTML = A.map((a, i) => `<tr><td><i style="background:var(--a${i + 1})"></i>${a[0]}</td><td>${a[1]}%</td><td>${a[2]}</td><td>${a[3]}</td></tr>`).join('') + `<tr><td><b>Total</b></td><td><b>100%</b></td><td><b>84.00B</b></td><td></td></tr>`;
    if (hasGsap && !reduce) gsap.from('#allocBar i', { scaleX: 0, duration: 1.4, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: bar, start: 'top 85%', once: true } });
  }

  // engine steps mirror the canvas phase (engine.js sets window.__phase)
  const steps = $$('#steps li');
  setInterval(() => { const ph = window.__phase ?? 0; steps.forEach((s, i) => s.classList.toggle('is-on', i <= ph)); }, 120);

  // countdown to the top of the hour
  const clock = $('#clock');
  const tick = () => { const d = new Date(), left = 3600 - (d.getMinutes() * 60 + d.getSeconds()); clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; };
  if (clock) { tick(); setInterval(tick, 1000); }

  // practice swap: constant product, 0.30% fee, 90/10 split. The pool and the wallet both remember each swap.
  const X0 = 1000, Y0 = 42840, L0 = 100, FEE = .003;
  let X = X0, Y = Y0, wL = L0, wU = 0, busy = false;
  const range = $('#pRange'), pIn = $('#pIn'), pOut = $('#pOut'), pPrice = $('#pPrice'), pImp = $('#pImpact'), pFee = $('#pFee'), pLp = $('#pLp'), pVe = $('#pVe'), btn = $('#pSwap'), done = $('#pDone'), balL = $('#pBalL'), balU = $('#pBalU'), reset = $('#pReset');
  const line = $('#curveLine'), ca = $('#curveA'), cb = $('#curveB'), seg = $('#curveSeg'), INTRO = done.textContent;
  const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  // curve plot: x from 860 to 1140 zkLTC
  const XA = 860, XB = 1140, sx = x => 30 + (x - XA) / (XB - XA) * 390, sy = y => 270 - (y - 36500) / (50500 - 36500) * 250;
  const arc = (a, b) => { let d = ''; const n = Math.max(1, Math.ceil(Math.abs(b - a) / 4)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += (d ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(X0 * Y0 / x).toFixed(1); } return d; };
  line.setAttribute('d', arc(XA, XB));
  const plX = $('#plX'), plY = $('#plY'), dX = $('#plDX'), dY = $('#plDY');
  const quote = a => { const out = Y - (X * Y) / (X + a * (1 - FEE)), spot = Y / X; return { out, spot, fee: a * FEE * spot, imp: a ? (1 - (out / a) / spot) * 100 : 0 }; };
  // a: amount leaving the wallet, from: how much of it has already landed in the pool
  const plot = (a, from = 0) => { const p = v => [sx(X + v), sy(X0 * Y0 / (X + v))], A = p(from), B = p(a); ca.setAttribute('cx', A[0]); ca.setAttribute('cy', A[1]); cb.setAttribute('cx', B[0]); cb.setAttribute('cy', B[1]); seg.setAttribute('d', arc(X + from, X + a)); };
  const pool = (x, y) => { plX.textContent = fmt(x, 0); plY.textContent = fmt(y, 0); };
  const wallet = (l, u) => { balL.textContent = fmt(l, l % 1 ? 1 : 0); balU.textContent = fmt(u); };
  function upd() {
    const a = Math.min(+range.value, wL), q = quote(a);
    pIn.textContent = a; pOut.textContent = fmt(q.out); pPrice.textContent = '$' + fmt(q.spot); pImp.textContent = (q.imp < .01 ? (a ? '<0.01' : '0') : fmt(q.imp)) + '%';
    pFee.textContent = '$' + fmt(q.fee); pLp.textContent = '$' + fmt(q.fee * .9); pVe.textContent = '$' + fmt(q.fee * .1);
    plot(a); pool(X, Y); dX.textContent = a ? '+' + a : ''; dY.textContent = a ? '−' + fmt(q.out, 0) : ''; btn.classList.remove('is-done'); btn.disabled = !a; btn.textContent = a ? 'Swap' : wL ? 'Choose an amount' : 'All swapped';
  }
  function swap() {
    const a = Math.min(+range.value, wL); if (!a || busy) return;
    const q = quote(a), l0 = wL, u0 = wU; busy = true; range.disabled = true; btn.classList.add('is-done'); btn.textContent = 'Swapped';
    const settle = () => {
      X += a; Y -= q.out; wL = l0 - a; wU = u0 + q.out; busy = false; range.disabled = false; range.max = wL; range.value = Math.min(a, wL); reset.hidden = false; wallet(wL, wU);
      done.textContent = `That was a swap: ${a} zkLTC in, ${fmt(q.out)} USDC out. ` + (wL ? 'The pool price moved a little, so try another.' : 'That is your whole practice wallet.');
    };
    const t0 = performance.now(), D = reduce ? 0 : 900;
    const run = now => { const k = D ? Math.min(1, Math.max(0, now - t0) / D) : 1, e = 1 - Math.pow(1 - k, 3); wallet(Math.round((l0 - a * e) * 10) / 10, u0 + q.out * e); plot(a, a * e); pool(X + a * e, Y - q.out * e); if (k < 1) requestAnimationFrame(run); else { settle(); setTimeout(() => { if (!busy) upd(); }, reduce ? 0 : 900); } };
    requestAnimationFrame(run);
  }
  range.addEventListener('input', upd); btn.addEventListener('click', swap);
  reset.addEventListener('click', () => { if (busy) return; X = X0; Y = Y0; wL = L0; wU = 0; range.max = L0; range.value = 10; reset.hidden = true; done.textContent = INTRO; wallet(wL, wU); upd(); btn.focus({ preventScroll: true }); });
  wallet(wL, wU); upd();
})();
