(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const nav = $('#nav'), sheet = $('#sheet'), menuBtn = $('#menuBtn');
  const go = (href) => { const el = $(href); if (!el) return; const y = el.getBoundingClientRect().top + scrollY - 70; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); };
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
  const rv = $$('.sec-head__p, .p, .card, .viz, .play__card, .pe, .chain li, .nv__card, .bc, .faq details, .supply__notes p, .ratio, .alloc, .facts, .machine__cv, .end__in > *');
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
  const COL = ['#0b0d10', '#2a2f37', '#4a515c', '#3a5cff', '#7b93ff', '#a9b8ff', '#9aa1ac', '#bcc2ca', '#d6dade'];
  const LBL = ['LP emissions 40%', 'Treasury 20%', 'Machine 19%', 'LitVM 11%'];
  const bar = $('#allocBar'), rows = $('#allocRows');
  if (bar) {
    bar.innerHTML = A.map((a, i) => `<i style="flex:${a[1]};background:${COL[i]}">${LBL[i] ? `<span style="color:${i < 4 ? '#eef0f3' : '#0b0d10'}">${LBL[i]}</span>` : ''}</i>`).join('');
    rows.innerHTML = A.map((a, i) => `<tr><td><i style="background:${COL[i]}"></i>${a[0]}</td><td>${a[1]}%</td><td>${a[2]}</td><td>${a[3]}</td></tr>`).join('') + `<tr><td><b>Total</b></td><td><b>100%</b></td><td><b>84.00B</b></td><td></td></tr>`;
    if (hasGsap && !reduce) gsap.from('#allocBar i', { scaleX: 0, duration: 1.4, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: bar, start: 'top 85%', once: true } });
  }

  // engine steps mirror the canvas phase (engine.js sets window.__phase)
  const steps = $$('#steps li');
  setInterval(() => { const ph = window.__phase ?? 0; steps.forEach((s, i) => s.classList.toggle('is-on', i <= ph)); }, 120);

  // countdown to the top of the hour
  const clock = $('#clock');
  const tick = () => { const d = new Date(), left = 3600 - (d.getMinutes() * 60 + d.getSeconds()); clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; };
  if (clock) { tick(); setInterval(tick, 1000); }

  // your first swap: constant product, 0.30% fee, 90/10 split
  const X0 = 1000, Y0 = 42840, FEE = .003;
  const range = $('#pRange'), pIn = $('#pIn'), pOut = $('#pOut'), pImp = $('#pImpact'), pFee = $('#pFee'), pLp = $('#pLp'), pVe = $('#pVe'), btn = $('#pSwap'), done = $('#pDone');
  const line = $('#curveLine'), ca = $('#curveA'), cb = $('#curveB'), seg = $('#curveSeg');
  const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  // curve plot: x from 600 to 1250 zkLTC
  const sx = x => 30 + (x - 600) / (1250 - 600) * 280, sy = y => 180 - (y - 30000) / (72000 - 30000) * 170;
  if (line) { let d = ''; for (let x = 600; x <= 1250; x += 5) d += (d ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(X0 * Y0 / x).toFixed(1); line.setAttribute('d', d); }
  function amount() { const v = +range.value; return Math.round((v / 100) ** 1.6 * 100 * 100) / 100 || 0; }
  function upd() {
    const a = Math.max(amount(), 0), aIn = a * (1 - FEE), out = Y0 - (X0 * Y0) / (X0 + aIn), fee = a * FEE * (Y0 / X0);
    const spot = Y0 / X0, avg = a ? out / a : spot, imp = a ? (1 - avg / spot) * 100 : 0;
    pIn.textContent = fmt(a, a < 10 ? 2 : 1); pOut.textContent = fmt(out); pImp.textContent = (imp < .01 ? '<0.01' : fmt(imp)) + '%';
    pFee.textContent = '$' + fmt(fee); pLp.textContent = '$' + fmt(fee * .9); pVe.textContent = '$' + fmt(fee * .1);
    ca.setAttribute('cx', sx(X0)); ca.setAttribute('cy', sy(Y0)); const x1 = X0 + a, y1 = X0 * Y0 / x1; cb.setAttribute('cx', sx(x1)); cb.setAttribute('cy', sy(y1));
    seg.setAttribute('x1', sx(X0)); seg.setAttribute('y1', sy(Y0)); seg.setAttribute('x2', sx(x1)); seg.setAttribute('y2', sy(y1));
    btn.classList.remove('is-done'); btn.textContent = a ? 'Swap' : 'Enter an amount'; done.hidden = true;
  }
  if (range) {
    range.addEventListener('input', upd); upd();
    btn.addEventListener('click', () => { if (!amount()) return; btn.classList.add('is-done'); btn.textContent = 'Swapped'; done.hidden = false; });
  }
})();
