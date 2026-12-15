/* ==========================================================================
   fun.js — extra motion & play layer (loader, wipes, tickers, doodle mode...)
   Plain script, no dependencies. Exposes window.__fun for games.js.
   ========================================================================== */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const html = document.documentElement;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const COLORS = ['#1f3dff', '#c8f169', '#ff66c4', '#141414', '#ffd23f'];

  // safe storage (private mode / blocked storage must never break the page)
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------- shared helpers ---------- */
  function confetti(x, y, count = 26) {
    if (reduce.matches) return;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('span');
      const size = 6 + Math.random() * 7;
      bit.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size * 1.5}px;background:${COLORS[i % COLORS.length]};border-radius:2px;pointer-events:none;z-index:1100;`;
      document.body.appendChild(bit);
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 170;
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 70;
      const an = bit.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rand(-360, 360)}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 150}px)) rotate(${rand(-450, 450)}deg)`, opacity: 0 },
      ], { duration: rand(900, 1500), easing: 'cubic-bezier(.2,.8,.3,1)' });
      an.onfinish = () => bit.remove();
    }
  }

  const toastHost = () => document.getElementById('fun-toasts');
  function toast(msg) {
    const host = toastHost();
    if (!host) return;
    const t = document.createElement('div');
    t.className = 'fun-toast';
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  }

  window.__fun = { confetti, toast, store, reduce, rand, pick };

  /* ---------- 1. intro loader ---------- */
  (function initLoader() {
    const loader = document.getElementById('loader');
    if (!html.classList.contains('is-loading') || !loader) return;
    const num = document.getElementById('loader-num');
    const fill = document.getElementById('loader-fill');
    const line = document.getElementById('loader-line');
    const lines = ['warming up the compiler…', 'fetching coffee ☕', 'resolving 404s…', 'untangling merge conflicts…', 'almost there…'];
    let p = 0, last = performance.now(), li = 0;

    function finish() {
      html.classList.remove('hold-anim');
      loader.classList.add('leaving');
      try { sessionStorage.setItem('intro-seen', '1'); } catch { /* ignore */ }
      loader.addEventListener('animationend', () => html.classList.remove('is-loading'), { once: true });
      setTimeout(() => html.classList.remove('is-loading'), 1400);
    }
    function tick(now) {
      const dt = now - last; last = now;
      // eased, slightly random progress; ~1.5s total
      p = Math.min(100, p + dt * (0.045 + Math.random() * 0.03));
      num.textContent = String(Math.floor(p));
      fill.style.width = `${p}%`;
      const idx = Math.min(lines.length - 1, Math.floor(p / 22));
      if (idx !== li) { li = idx; line.textContent = lines[idx]; }
      if (p < 100) requestAnimationFrame(tick); else setTimeout(finish, 180);
    }
    requestAnimationFrame(tick);
  })();

  /* ---------- 2. section wipes on in-page jumps ---------- */
  (function initWipes() {
    const wipe = document.getElementById('wipe');
    if (!wipe || reduce.matches || !wipe.animate) return;
    const cols = Array.from(wipe.children);
    let busy = false;

    const run = (from, to, base) => Promise.all(cols.map((c, i) =>
      c.animate([{ transform: `translateY(${from}%)` }, { transform: `translateY(${to}%)` }],
        { duration: 480, delay: base + i * 70, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished));

    async function jump(target) {
      busy = true;
      await run(101, 0, 0);
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      history.replaceState(null, '', `#${target.id}`);
      await new Promise((r) => setTimeout(r, 120));
      await run(0, -101, 0);
      cols.forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
      busy = false;
    }

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const id = a.getAttribute('href').slice(1);
      if (!id || id === 'top') return;
      const target = document.getElementById(id);
      if (!target) return;
      const dist = Math.abs(target.getBoundingClientRect().top);
      if (dist < window.innerHeight * 1.4) return; // short hops keep the normal smooth scroll
      e.preventDefault();
      if (!busy) jump(target);
    });
  })();

  /* ---------- 3. stock-ticker bands (speed up while you scroll) ---------- */
  (function initTickers() {
    const bands = Array.from(document.querySelectorAll('[data-ticker]'));
    if (!bands.length) return;
    const items = [
      ['Python', 4.2], ['Kotlin', 3.1], ['Compose', 2.4], ['OpenCV', 5.7], ['MediaPipe', 6.3], ['Supabase', 1.9],
      ['ADB', 2.8], ['Coffee', 99], ['Bugs', -12], ['Commits', 34], ['Vibes', 100], ['Sleep', -3], ['Tests', 7.7],
    ];
    const fmt = (v) => `${v >= 0 ? '▲ +' : '▼ '}${Math.abs(v).toFixed(1)}%`;
    const states = [];

    bands.forEach((band) => {
      const track = band.querySelector('.ticker-track');
      const build = () => items.map(([name, v]) =>
        `<span class="tk"><b>${name}</b><em class="${v >= 0 ? 'up' : 'down'}">${fmt(v)}</em></span><span class="tk-sep" aria-hidden="true">✦</span>`).join('');
      track.innerHTML = build() + build();
      states.push({ band, track, x: 0, dir: Number(band.dataset.dir) || -1, half: 0 });
    });
    const measure = () => states.forEach((s) => { s.half = s.track.scrollWidth / 2; });
    measure();
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    // stocks wobble every couple of seconds
    setInterval(() => {
      document.querySelectorAll('.tk em').forEach((em) => {
        if (Math.random() > 0.18) return;
        const v = rand(-9, 9);
        em.className = v >= 0 ? 'up' : 'down';
        em.textContent = fmt(v);
      });
    }, 1600);

    if (reduce.matches) return;
    let lastY = window.scrollY, vel = 0, lastT = performance.now();
    function frame(now) {
      const dt = Math.min(now - lastT, 50); lastT = now;
      const y = window.scrollY;
      vel += (Math.abs(y - lastY) - vel) * 0.12; lastY = y;
      states.forEach((s) => {
        if (!s.half) return;
        s.x += s.dir * (0.06 + Math.min(vel, 60) * 0.045) * dt;
        if (s.x <= -s.half) s.x += s.half;
        if (s.x >= 0) s.x -= s.half;
        s.track.style.transform = `translate3d(${s.x}px,0,0)`;
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- 4. scroll doodle line + rocket ---------- */
  (function initScrollLine() {
    const fill = document.getElementById('sl-fill');
    const rocket = document.getElementById('sl-rocket');
    const line = document.getElementById('scroll-line');
    if (!fill || !rocket || !line) return;
    let ticking = false;
    function update() {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      fill.style.strokeDashoffset = String(1 - p);
      rocket.style.top = `${p * 100}%`;
    }
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req, { passive: true });
    update();
  })();

  /* ---------- 5. magnetic buttons ---------- */
  (function initMagnetic() {
    if (reduce.matches || !finePointer.matches) return;
    const els = Array.from(document.querySelectorAll('.sticker-btn, .footer-sticker, .back-top-pill, .vault-unlock, .g-btn, .floating-nav .brand-pill, .floating-nav .nav-link, .floating-nav .email-pill, .floating-nav .copy-btn')).concat(
      Array.from(document.querySelectorAll('.fun-dock button')));
    els.forEach((el) => el.classList.add('mag'));
    document.addEventListener('pointermove', (e) => {
      document.querySelectorAll('.mag').forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const near = Math.hypot(dx, dy) < Math.max(r.width, 90) * 0.85;
        const k = el.classList.contains('nav-link') ? 0.5 : 1; // nav links pull gently so the sliding active pill stays aligned
        el.style.translate = near ? `${(dx * 0.25 * k).toFixed(1)}px ${(dy * 0.35 * k).toFixed(1)}px` : '';
      });
    }, { passive: true });
  })();

  /* ---------- 6. text scramble on kickers (when revealed) + card titles (hover) ---------- */
  (function initScramble() {
    if (reduce.matches) return;
    const glyphs = '!<>-_\\/[]{}=+*^?#01';
    function scramble(el) {
      const final = el.dataset.final || (el.dataset.final = el.textContent);
      const len = final.length;
      let frame = 0;
      clearInterval(el._sc);
      el._sc = setInterval(() => {
        frame++;
        const reveal = Math.floor(frame / 2);
        el.textContent = final.split('').map((ch, i) => (ch === ' ' || i < reveal ? ch : pick(glyphs.split('')))).join('');
        if (reveal >= len) { clearInterval(el._sc); el.textContent = final; }
      }, 32);
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { scramble(en.target); io.unobserve(en.target); }
      }), { threshold: 0.6 });
      document.querySelectorAll('.mono-kicker').forEach((k) => io.observe(k));
    }
    document.querySelectorAll('.project-card h3, .craft-card h3').forEach((h) =>
      h.addEventListener('pointerenter', () => scramble(h)));
  })();

  /* ---------- 7. emoji stickers that pop out of project cards on hover ---------- */
  (function initCardPops() {
    const map = { android: '🤖', python: '🐍', 'web-ai': '🧠', systems: '⚙️' };
    document.querySelectorAll('.project-card, .featured-dark-card').forEach((card) => {
      const cat = (card.dataset.category || 'systems').split(' ')[0];
      const pop = document.createElement('span');
      pop.className = 'card-pop';
      pop.setAttribute('aria-hidden', 'true');
      pop.textContent = map[cat] || '✨';
      card.appendChild(pop);
    });
  })();

  /* ---------- 8. click anywhere: a random hand-drawn doodle draws itself ---------- */
  (function initClickDoodles() {
    if (reduce.matches) return;
    const shapes = [
      'M32 6L39 24L58 25L43 37L48 56L32 45L16 56L21 37L6 25L25 24Z', // star
      'M32 54C8 36 6 16 20 12C28 10 32 18 32 18C32 18 36 10 44 12C58 16 56 36 32 54Z', // heart
      'M32 32C32 28 36 28 36 32C36 40 24 40 24 30C24 18 42 18 44 32C46 48 20 52 14 34', // spiral
      'M6 40L18 18L30 42L42 16L58 44', // zigzag
      'M8 50C20 10 44 10 54 30M54 30L42 28M54 30L52 42', // curl arrow
      'M32 6V58M6 32H58M14 14L50 50M50 14L14 50', // asterisk
      'M10 34C8 14 36 6 50 20C60 32 44 58 24 52C6 46 14 26 32 24', // scribble loop
    ];
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('drawing')) return;
      if (e.target.closest('a, button, input, textarea, select, label, [role="button"], .sticker, .arcade, .knoll-item, .fun-dock')) return;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('class', 'click-doodle');
      svg.style.left = `${e.clientX - 32}px`;
      svg.style.top = `${e.clientY - 32}px`;
      svg.style.rotate = `${rand(-25, 25)}deg`;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pick(shapes));
      path.setAttribute('pathLength', '1');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', pick(COLORS.filter((c) => c !== '#c8f169')));
      path.setAttribute('stroke-width', '3.5');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.style.strokeDasharray = '1';
      svg.appendChild(path);
      document.body.appendChild(svg);
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      svg.animate([{ opacity: 1, scale: 1 }, { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 0, scale: 1.25 }], { duration: 1400, easing: 'ease-out' }).onfinish = () => svg.remove();
    });
  })();

  /* ---------- 9. doodle mode: draw on the page with fading ink ---------- */
  (function initDoodleMode() {
    const btn = document.getElementById('dock-draw');
    const canvas = document.getElementById('doodle-canvas');
    if (!btn || !canvas) return;
    const ctx = canvas.getContext('2d');
    let strokes = [], current = null, raf = 0;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function render() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();
      strokes = strokes.filter((s) => now - s.t < 3200 || s === current);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.forEach((s) => {
        const age = now - s.t;
        ctx.globalAlpha = s === current ? 1 : Math.max(0, 1 - Math.max(0, age - 1800) / 1400);
        ctx.strokeStyle = s.color; ctx.lineWidth = 4.5;
        ctx.beginPath();
        s.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      raf = strokes.length ? requestAnimationFrame(render) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };

    function setMode(on) {
      document.body.classList.toggle('drawing', on);
      btn.setAttribute('aria-pressed', String(on));
      if (on) toast('Doodle mode: draw anywhere. Esc to stop.');
    }
    btn.addEventListener('click', () => setMode(!document.body.classList.contains('drawing')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMode(false); });

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      current = { pts: [[e.clientX, e.clientY]], t: performance.now(), color: pick(['#1f3dff', '#ff66c4', '#141414']) };
      strokes.push(current); kick();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!current) return;
      current.pts.push([e.clientX, e.clientY]); current.t = performance.now(); kick();
    });
    const end = () => { current = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  })();

  /* ---------- 10. Konami code easter egg ---------- */
  (function initKonami() {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let i = 0;
    document.addEventListener('keydown', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === seq[i] ? i + 1 : (k === seq[0] ? 1 : 0);
      if (i < seq.length) return;
      i = 0;
      toast('👾 Konami! +30 lives. Welcome, fellow gamer.');
      if (reduce.matches) return;
      const icons = ['👾', '🚀', '☕', '🐛', '✨', '🧠', '🎮', '💾'];
      for (let n = 0; n < 46; n++) {
        const el = document.createElement('span');
        el.className = 'konami-rain';
        el.textContent = pick(icons);
        el.style.left = `${rand(0, 98)}vw`;
        document.body.appendChild(el);
        el.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(${window.innerHeight + 90}px) rotate(${rand(-360, 360)}deg)`, opacity: 1 }],
          { duration: rand(1800, 3600), delay: rand(0, 1600), easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'backwards' }).onfinish = () => el.remove();
      }
    });
    console.log('%cpsst: ↑ ↑ ↓ ↓ ← → ← → B A', 'font:600 13px monospace;color:#1f3dff');
  })();
})();


/* ---------- mobile: tuck the dock away while scrolling down ---------- */
(() => {
  const dock = document.getElementById('fun-dock');
  if (!dock) return;
  let last = window.scrollY, tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, d = y - last;
      if (Math.abs(d) > 8) { dock.classList.toggle('tucked', d > 0 && y > 200 && innerWidth <= 640 && !document.querySelector('.arcade')); last = y; }
      tick = false;
    });
  }, { passive: true });
})();
