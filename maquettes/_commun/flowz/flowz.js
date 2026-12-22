/* Maison Dev · moteur du style « FLOWZ » (GSAP + ScrollTrigger + Lenis, hébergés ici). */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const root = document.documentElement;
  root.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]anim=1/.test(location.search);
  root.classList.toggle('calm', reduce);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const motion = hasGsap && !reduce;
  let lenis = null;

  /* ---------- menu ---------- */
  const hd = $('#hd'), menuBtn = $('.hd__menu'), menu = $('#menu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Fermer' : 'Menu';
    document.body.classList.toggle('menu-open', open);
    if (open) hd.classList.remove('is-hidden');
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- copy e-mail ---------- */
  $$('[data-copy]').forEach(btn => {
    const label = $('.copy__label', btn);
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy');
      const show = msg => { label.textContent = msg; window.setTimeout(() => { label.textContent = 'Copier'; }, 1800); };
      const fallback = () => {
        const el = document.getElementById(btn.getAttribute('aria-controls'));
        if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
        show('Sélectionné');
      };
      try { navigator.clipboard.writeText(text).then(() => show('Copié'), fallback); } catch (e) { fallback(); }
    });
  });

  /* ---------- atelier board: drag the prints ---------- */
  (function board() {
    const boardEl = $('.board'); if (!boardEl) return;
    const wide = window.matchMedia('(min-width: 760px)');
    let z = 10;
    $$('.pin', boardEl).forEach(pin => {
      let drag = false, pid = null, sx = 0, sy = 0, ox = 0, oy = 0;
      const read = () => [parseFloat(pin.style.getPropertyValue('--dx')) || 0, parseFloat(pin.style.getPropertyValue('--dy')) || 0];
      const place = (dx, dy) => {
        const bw = boardEl.clientWidth, bh = boardEl.clientHeight, pw = pin.offsetWidth, ph = pin.offsetHeight;
        dx = Math.max(-pin.offsetLeft - pw * 0.25, Math.min(bw - pin.offsetLeft - pw * 0.75, dx));
        dy = Math.max(-pin.offsetTop - ph * 0.25, Math.min(bh - pin.offsetTop - ph * 0.6, dy));
        pin.style.setProperty('--dx', dx.toFixed(1) + 'px');
        pin.style.setProperty('--dy', dy.toFixed(1) + 'px');
      };
      pin.addEventListener('pointerdown', e => {
        if (!wide.matches || e.button !== 0) return;
        drag = true; pid = e.pointerId; [ox, oy] = read(); sx = e.clientX; sy = e.clientY;
        pin.style.zIndex = ++z; pin.classList.add('is-drag');
        try { pin.setPointerCapture(pid); } catch (_) {}
        e.preventDefault();
      });
      pin.addEventListener('pointermove', e => { if (drag && e.pointerId === pid) place(ox + e.clientX - sx, oy + e.clientY - sy); });
      const end = () => { if (!drag) return; drag = false; pin.classList.remove('is-drag'); try { pin.releasePointerCapture(pid); } catch (_) {} };
      pin.addEventListener('pointerup', end);
      pin.addEventListener('pointercancel', end);
      pin.addEventListener('keydown', e => {
        if (!wide.matches) return;
        const step = e.shiftKey ? 48 : 14; let [dx, dy] = read();
        if (e.key === 'ArrowLeft') dx -= step; else if (e.key === 'ArrowRight') dx += step;
        else if (e.key === 'ArrowUp') dy -= step; else if (e.key === 'ArrowDown') dy += step; else return;
        e.preventDefault(); pin.style.zIndex = ++z; place(dx, dy);
      });
    });
  })();

  /* ---------- header turns dark over the cream atelier ---------- */
  if ('IntersectionObserver' in window) {
    const paperObs = new IntersectionObserver(entries => {
      entries.forEach(en => hd.classList.toggle('on-paper', en.isIntersecting));
    }, { rootMargin: '-30px 0px -93% 0px' });
    if ($('.atelier')) paperObs.observe($('.atelier'));
  }

  /* ---------- hero photo cycle ---------- */
  const heroImgs = $$('.hero__img');
  const capName = $('.hero__capname'), capKind = $('.hero__capkind');
  let heroIdx = 0, heroProg = 0, heroVisible = true, cycleTimer = 0;
  function showHero(i) {
    heroImgs[heroIdx].classList.remove('is-on');
    heroIdx = i;
    heroImgs[i].classList.add('is-on');
    capName.textContent = heroImgs[i].dataset.name;
    capKind.textContent = heroImgs[i].dataset.kind;
  }
  function cycle() {
    if (heroVisible && !document.hidden) showHero((heroIdx + 1) % heroImgs.length);
    cycleTimer = window.setTimeout(cycle, heroProg > 0.45 ? 3200 : 1700);
  }
  function startCycle() { if (reduce || cycleTimer) return; cycleTimer = window.setTimeout(cycle, 1700); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; }).observe($('.hero'));
  }


  /* ---------- ouvert / fermé, heure de Paris ---------- */
  (function status() {
    const el = $('[data-status]'), HR = window.HORAIRES, S = window.SAISON; if (!el || !HR) return;
    const o = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(x => { o[x.type] = x.value; });
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday.slice(0, 3)), now = `${o.hour}:${o.minute}`, date = `${o.year}-${o.month}-${o.day}`;
    const hh = t => t.replace(/^0/, '').replace(':', 'h').replace('h00', 'h');
    const say = (txt, open) => { $('span', el).textContent = txt; el.classList.toggle('open', !!open); };
    if (S && (date < S.debut || date > S.fin)) { say(el.dataset.hors || 'Fermé pour la saison'); return; }
    const cur = (HR[day] || []).find(p => now >= p[0] && now < p[1]);
    if (cur) { say(`Ouvert · jusqu’à ${hh(cur[1])}`, true); return; }
    const names = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    for (let k = 0; k < 8; k++) {
      const p = (HR[(day + k) % 7] || []).find(q => k > 0 || q[0] > now);
      if (p) { say(`Fermé · ouvre ${k === 0 ? '' : k === 1 ? 'demain ' : names[(day + k) % 7] + ' '}à ${hh(p[0])}`); return; }
    }
  })();

  /* ---------- barre d'appel sur téléphone ---------- */
  const callbar = $('.callbar');
  if (callbar) {
    const bar = () => callbar.classList.toggle('show', window.scrollY > $('.hero').offsetHeight * 0.55);
    window.addEventListener('scroll', bar, { passive: true }); bar();
  }

  /* ---------- photos : version légère d'abord, grand format ensuite sur ordinateur ---------- */
  window.addEventListener('load', () => {
    if (window.innerWidth < 900) return;
    $$('[data-hd]').forEach(el => {
      const im = new Image();
      im.onload = () => el.setAttribute(el.tagName.toLowerCase() === 'image' ? 'href' : 'src', im.src);
      im.src = el.dataset.hd;
    });
  });
  $$('img').forEach(img => img.addEventListener('error', () => { img.style.visibility = 'hidden'; }));

  /* ---------- choix et formulaires de démonstration ---------- */
  $$('.chips').forEach(c => c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', c).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  $$('form[data-demo]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const ok = $('.ok', f); if (ok) ok.hidden = false; }));

  /* ---------- hero: zoom through the logo flower ---------- */
  const hero = $('.hero'), stage = $('.hero__stage'), hsvg = $('.hero__svg');
  const hbg = $('.hero__photobg'), hshade = $('.hero__shade'), over = $('.hero__over');
  const hfade = $$('.hero__fade'), hstate = $('.hero__statement'), hdLogo = $('.hd__logo');
  const logos = $$('.hero__logo'), wins = $$('.hero__win');
  const uses = $$('.lg-u'), peaks = $$('.pk');
  const zEase = t => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
  let hlogo = logos[0], hwin = wins[0], LW = 1, LH = 1, FCX = 0, FCY = 0, RMIN = 1;
  let W = 0, H = 0, A = 1, FX = 0, FY = 0, SMAX = 10, PX = 0, PY = 0, PW = 1, PH = 1;

  function heroLayout() {
    W = stage.clientWidth; H = stage.clientHeight;
    if (!W || !H) return;
    hsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    hsvg.setAttribute('preserveAspectRatio', 'none');
    const pick = W < 760 ? 'narrow' : 'wide';
    logos.forEach(l => { l.toggleAttribute('hidden', l.dataset.geo !== pick); if (l.dataset.geo === pick) hlogo = l; });
    wins.forEach(w => { const on = w.dataset.geo === pick; w.style.display = on ? '' : 'none'; if (on) hwin = w; });
    [LW, LH, FCX, FCY, RMIN, PX, PY, PW, PH] = hlogo.dataset.box.split(' ').map(Number);
    const maxW = Math.min(W * (W < 760 ? 0.88 : 0.9), 1640);
    A = Math.min(maxW / LW, (H * 0.58) / LH);
    const ox = (W - LW * A) / 2, oy = (H - LH * A) / 2 + H * 0.01;

    FX = ox + FCX * A; FY = oy + FCY * A;
    SMAX = (Math.hypot(W / 2, H / 2) / (RMIN * A)) * 1.18;
    [hbg, hshade].forEach(r => { r.setAttribute('x', 0); r.setAttribute('y', 0); r.setAttribute('width', W); r.setAttribute('height', H); });
    heroImgs.forEach(img => {
      const ratio = parseFloat(img.dataset.ratio) || 1, fx = parseFloat(img.dataset.fx) || 0.5, fy = parseFloat(img.dataset.fy) || 0.5;
      let w = W, h = W / ratio;
      if (h < H) { h = H; w = H * ratio; }
      const x = Math.min(0, Math.max(W - w, W / 2 - fx * w));
      const y = Math.min(0, Math.max(H - h, H / 2 - fy * h));
      img._box = { x, y, w, h, fx, fy };
      img.setAttribute('x', x.toFixed(1)); img.setAttribute('y', y.toFixed(1));
      img.setAttribute('width', w.toFixed(1)); img.setAttribute('height', h.toFixed(1));
      img.setAttribute('preserveAspectRatio', 'none');
    });
    uses.forEach(u => { u.style.strokeWidth = (1.5 / A).toFixed(2); });
    if (over) {
      const [bx, by, bs] = hlogo.dataset.over.split(' ').map(Number);
      over.style.fontSize = (bs * A).toFixed(1) + 'px';
      over.style.transform = `translate(${(ox + bx * A).toFixed(1)}px, ${(oy + by * A).toFixed(1)}px) translateY(-100%)`;
    }
    heroRender(heroProg);
  }

  function heroRender(p) {
    heroProg = p;
    const z = zEase(clamp01(p / 0.8));
    const s = Math.exp(Math.log(SMAX) * z);
    const cx = FX + (W / 2 - FX) * z, cy = FY + (H / 2 - FY) * z;
    const k = A * s;
    const m = `matrix(${k.toFixed(5)},0,0,${k.toFixed(5)},${(cx - FCX * k).toFixed(2)},${(cy - FCY * k).toFixed(2)})`;
    hlogo.setAttribute('transform', m);
    // la photo tient d'abord entière dans le symbole, puis grandit avec lui jusqu'au plein écran
    const L = cx + (PX - FCX) * k, T = cy + (PY - FCY) * k, R = L + PW * k, B = T + PH * k;
    heroImgs.forEach(img => {
      const b = img._box; if (!b) return;
      const q0 = Math.min(1, 1.35 * Math.max(PW * A / b.w, PH * A / b.h)), q = Math.min(1, q0 * s);
      const t = q0 < 1 ? (q - q0) / (1 - q0) : 1, w = b.w * q, h = b.h * q;
      let x = ((L + R) / 2 - b.fx * w) * (1 - t) + b.x * t, y = ((T + B) / 2 - b.fy * h) * (1 - t) + b.y * t;
      x = Math.max(Math.min(x, Math.max(0, L)), Math.min(W, R) - w);
      y = Math.max(Math.min(y, Math.max(0, T)), Math.min(H, B) - h);
      img.setAttribute('transform', `matrix(${q.toFixed(4)},0,0,${q.toFixed(4)},${(x - b.x * q).toFixed(2)},${(y - b.y * q).toFixed(2)})`);
    });
    hwin.setAttribute('transform', m);
    const f = (1 - clamp01(p / 0.07)).toFixed(3);
    hfade.forEach(el => { el.style.opacity = f; });
    const st = clamp01((p - 0.74) / 0.14);
    hstate.style.opacity = st.toFixed(3);
    hstate.style.transform = `translateY(calc(-50% + ${((1 - st) * 40).toFixed(1)}px))`;
    hshade.setAttribute('opacity', (clamp01((p - 0.55) / 0.35)).toFixed(3));
    hdLogo.style.opacity = p > 0.97 ? '1' : '0';
  }

  if (!motion) {
    heroLayout();
    window.addEventListener('resize', heroLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(heroLayout);
    const top = () => { hdLogo.style.opacity = window.scrollY > hero.offsetHeight * 0.7 ? '1' : '0'; };
    window.addEventListener('scroll', top, { passive: true }); top();
    startCycle(); return;
  }

  /* =================== motion =================== */
  root.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);

  if (typeof window.Lenis === 'function') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6 }); else target.scrollIntoView({ behavior: 'smooth' });
  }));

  heroLayout();
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: self => heroRender(self.progress) });
  ScrollTrigger.addEventListener('refresh', heroLayout);

  /* ---------- intro: the logo draws itself while the photos load ---------- */
  (function intro() {
    const photos = $('.hero__photos'), ui = $('.hero__ui'), count = $('.hero__count'), countNum = $('.hero__count b');
    gsap.set(uses, { fillOpacity: 0, strokeOpacity: 1, strokeDasharray: 1000, strokeDashoffset: 1000 });
    gsap.set(peaks, { strokeDasharray: 1000, strokeDashoffset: 1000 });
    gsap.set('.cap', { opacity: 0 });
    gsap.set(photos, { opacity: 0 });
    gsap.set(ui, { autoAlpha: 0 });
    hd.classList.add('is-hidden');
    if (lenis) lenis.stop();
    const srcs = heroImgs.map(i => i.getAttribute('href'));
    let loaded = 0;
    const loads = Promise.all(srcs.map(src => new Promise(res => {
      const im = new Image();
      im.onload = im.onerror = () => { loaded += 1; res(); };
      im.src = src;
    })));
    const clock = { t: 0 };
    const drawn = new Promise(res => {
      gsap.timeline({ onComplete: res })
        .to(uses, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.12 }, 0)
        .to(peaks, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
        .to(clock, { t: 100, duration: 1.4, ease: 'power1.inOut' }, 0);
    });
    const tickCount = () => { countNum.textContent = String(Math.round(Math.min(clock.t, (loaded / srcs.length) * 100))).padStart(3, '0'); };
    gsap.ticker.add(tickCount);
    const ready = Promise.all([drawn, Promise.race([loads, new Promise(r => window.setTimeout(r, 2600))])]);
    ready.then(() => {
      loaded = srcs.length;
      tickCount();
      gsap.timeline({
        onComplete: () => { gsap.ticker.remove(tickCount); if (lenis) lenis.start(); startCycle(); ScrollTrigger.refresh(); }
      })
        .to(uses, { fillOpacity: 1, duration: 0.7, ease: 'power2.out' }, 0.05)
        .to(uses, { strokeOpacity: 0, duration: 0.5 }, 0.35)
        .to('.cap', { opacity: 1, duration: 0.6 }, 0.1)
        .set(peaks, { strokeDasharray: 'none' }, 0.1)
        .to(count, { autoAlpha: 0, y: 14, duration: 0.45, ease: 'power2.in' }, 0.1)
        .to(photos, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.25)
        .call(() => hd.classList.remove('is-hidden'), null, 0.45)
        .to(ui, { autoAlpha: 1, duration: 0.7 }, 0.6);
    });
  })();

  /* ---------- header hides on the way down ---------- */
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      const down = y > lastY + 2, up = y < lastY - 2;
      if (menu.hidden) { if (down && y > 160) hd.classList.add('is-hidden'); else if (up) hd.classList.remove('is-hidden'); }
      lastY = y;
    }
  });

  /* ---------- marquee driven by scroll speed ---------- */
  (function marquee() {
    const track = $('.marquee__track'), set = $('.marquee__set');
    if (!track || !set) return;
    let x = 0, dir = -1, boost = 0, setW = set.offsetWidth;
    ScrollTrigger.addEventListener('refresh', () => { setW = set.offsetWidth; });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => { dir = self.direction === 1 ? -1 : 1; boost = Math.min(Math.abs(self.getVelocity()) / 900, 7); } });
    gsap.ticker.add((time, dt) => {
      boost *= 0.93;
      x += dir * (0.05 + boost * 0.11) * dt;
      if (setW > 0) { while (x <= -setW) x += setW; while (x > 0) x -= setW; }
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    });
  })();

  /* ---------- titles: letters rise in ---------- */
  $$('.title__noun').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    const sr = document.createElement('span');
    sr.className = 'sr-only'; sr.textContent = text;
    el.appendChild(sr);
    const chars = Array.from(text).map(ch => {
      const s = document.createElement('span');
      s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
      return s;
    });
    gsap.from(chars, {
      yPercent: 55, rotate: 6, opacity: 0.2, duration: 1.1, ease: 'expo.out', stagger: 0.035,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  /* ---------- manifesto: words light up as you read ---------- */
  (function manifesto() {
    const el = $('.mani__text'); if (!el) return;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    const words = $$('.w', el);
    gsap.fromTo(words, { opacity: 0.16 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true }
    });
  })();

  /* ---------- caps: horizontal gallery on large screens ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const caps = $('.caps'); if (!caps) return;
    const track = $('.caps__track'), bar = $('.caps__progress span');
    const cards = $$('.card, .caps__end', track);
    root.classList.add('caps-h');
    let dist = 0;
    const size = () => {
      dist = Math.max(0, track.scrollWidth - window.innerWidth);
      caps.style.height = `${window.innerHeight + dist}px`;
    };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    const skew = gsap.quickTo(cards, 'skewX', { duration: 0.7, ease: 'power3' });
    const onEnd = () => skew(0);
    ScrollTrigger.addEventListener('scrollEnd', onEnd);
    ScrollTrigger.create({
      trigger: caps, start: 'top top', end: 'bottom bottom',
      onUpdate: self => {
        gsap.set(track, { x: -self.progress * dist });
        bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -450));
      }
    });
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', size);
      ScrollTrigger.removeEventListener('scrollEnd', onEnd);
      root.classList.remove('caps-h');
      caps.style.height = '';
      gsap.set(track, { clearProps: 'transform' });
      gsap.set(cards, { clearProps: 'transform' });
    };
  });

  /* ---------- parallax ---------- */
  $$('[data-speed]').forEach(el => {
    const amt = ((parseFloat(el.dataset.speed) || 1) - 1) * 260;
    gsap.fromTo(el, { y: -amt }, { y: amt, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-pimg]').forEach(img => {
    gsap.set(img, { scale: 1.16 });
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-reveal-img]').forEach(fig => {
    gsap.fromTo(fig, { clipPath: 'inset(12% 9% 12% 9%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top 96%', end: 'top 40%', scrub: true } });
  });
  $$('.ghost').forEach(g => gsap.fromTo(g, { xPercent: 4 }, { xPercent: -34, ease: 'none', scrollTrigger: { trigger: g.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- gentle rise for text blocks ---------- */
  $$('.lede, .rise, .mani__side, .ft__cols > div').forEach(el => {
    gsap.from(el, { y: 36, opacity: 0.25, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  /* ---------- marinière: the page turns blue ---------- */
  const tint = $('.bgtint');
  if (tint && $('.mari')) gsap.timeline({ scrollTrigger: { trigger: '.mari', start: 'top 72%', end: 'bottom 28%', scrub: true } })
    .fromTo(tint, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'none' })
    .to(tint, { opacity: 1, duration: 0.68 })
    .to(tint, { opacity: 0, duration: 0.16, ease: 'none' });

  /* ---------- footer logo draws itself ---------- */
  const fuses = $$('.ft__logo use');
  gsap.set(fuses, { strokeDasharray: 1000, strokeDashoffset: 1000, fillOpacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: '.ft__logo', start: 'top 98%', end: 'bottom bottom', scrub: true } })
    .to(fuses, { strokeDashoffset: 0, ease: 'none', stagger: 0.08, duration: 1 })
    .to(fuses, { fillOpacity: 1, ease: 'none', duration: 0.5 }, '>-0.25');

  /* ---------- cursor + magnetic buttons ---------- */
  if (finePointer) {
    const cur = $('.cursor'), label = $('.cursor__label');
    root.classList.add('has-cursor');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.45, ease: 'power3' });
    window.addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) { label.textContent = t.dataset.cursor; cur.classList.add('is-on'); }
    });
    document.addEventListener('pointerout', e => {
      const t = e.target.closest('[data-cursor]');
      if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) cur.classList.remove('is-on');
    });
    $$('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.28);
        my((e.clientY - r.top - r.height / 2) * 0.38);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- keep measurements fresh ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
