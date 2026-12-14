/* ==========================================================================
   games.js — a random tiny minigame stands between you and each GitHub repo.
   Always skippable ("skip -> open repo"), can be switched off in the dock, and
   disabled automatically for prefers-reduced-motion. Needs fun.js (window.__fun).
   ========================================================================== */
(function () {
  'use strict';
  const F = window.__fun;
  if (!F) return;
  const { confetti, toast, store, reduce, rand, pick } = F;

  const SKIP_KEY = 'arcade-skip';
  const WINS_KEY = 'arcade-wins';
  const REPOS_KEY = 'arcade-repos';
  let skipAll = store.get(SKIP_KEY, '0') === '1';
  let lastGame = null;
  let current = null; // active arcade instance

  const isRepoLink = (a) => {
    try {
      const u = new URL(a.href);
      return u.hostname === 'github.com' && /^\/ahamviraj(\/|$)/i.test(u.pathname);
    } catch { return false; }
  };
  const repoName = (url) => {
    const p = new URL(url).pathname.split('/').filter(Boolean);
    return p[1] || p[0] || 'github';
  };
  const readJSON = (k, d) => { try { return JSON.parse(store.get(k, '')) || d; } catch { return d; } };

  /* ---------- progress / achievements ---------- */
  const scoreEl = () => document.getElementById('dock-score');
  function allRepoUrls() {
    const set = new Set();
    document.querySelectorAll('a[href]').forEach((a) => { if (isRepoLink(a) && new URL(a.href).pathname.split('/').filter(Boolean).length >= 2) set.add(a.href.replace(/\/$/, '')); });
    return Array.from(set);
  }
  function renderScore(bump) {
    const el = scoreEl();
    if (!el) return;
    const done = readJSON(REPOS_KEY, []).length;
    el.textContent = `🏆 ${done}/${allRepoUrls().length}`;
    if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }
  function recordWin(gameId, url) {
    const repos = readJSON(REPOS_KEY, []);
    const clean = url.replace(/\/$/, '');
    const isNew = !repos.includes(clean);
    if (isNew) { repos.push(clean); store.set(REPOS_KEY, JSON.stringify(repos)); }
    const wins = readJSON(WINS_KEY, {});
    wins[gameId] = (wins[gameId] || 0) + 1;
    store.set(WINS_KEY, JSON.stringify(wins));
    renderScore(true);
    const total = Object.values(wins).reduce((a, b) => a + b, 0);
    if (total === 1) toast('🏆 Achievement: first repo unlocked!');
    else if (Object.keys(wins).length === GAMES.length) toast('🎖️ Achievement: Arcade Master (won every game)');
    else if (isNew && repos.length === allRepoUrls().length) toast('👑 Achievement: unlocked every repo!');
  }

  /* ---------- the games ---------- */
  // ctx: { root, win(), lose(msg), status(text, warn), cleanup(fn) }
  const GAMES = [
    {
      id: 'bugs', title: 'Bug Squash', blurb: 'Squash 10 bugs in 12 seconds. Spare the ✨ features!',
      mount(ctx) {
        const arena = document.createElement('div');
        arena.className = 'g-arena';
        ctx.root.appendChild(arena);
        let squashed = 0, time = 12, over = false;
        const need = 10;
        const upd = () => ctx.status(`${squashed}/${need} · ${time}s`);
        upd();

        function spawn() {
          if (over) return;
          const feature = Math.random() < 0.22;
          const el = document.createElement('span');
          el.className = 'g-bug';
          el.textContent = feature ? '✨' : pick(['🐛', '🐞', '🪲', '🦗']);
          el.style.left = `${rand(4, 86)}%`;
          el.style.top = `${rand(6, 80)}%`;
          el.setAttribute('role', 'button');
          el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (over || el.classList.contains('squashed')) return;
            el.classList.add('squashed');
            if (feature) { squashed = Math.max(0, squashed - 1); ctx.status('Oops, that was a feature!', true); }
            else squashed++;
            setTimeout(() => el.remove(), 350);
            if (squashed >= need) { over = true; ctx.win(); } else if (!feature) upd();
          });
          arena.appendChild(el);
          setTimeout(() => el.remove(), rand(1000, 1700));
          setTimeout(spawn, rand(260, 470));
        }
        spawn(); spawn();
        const iv = setInterval(() => {
          if (over) return;
          time--; upd();
          if (time <= 0) { over = true; ctx.lose('The bugs survived. Ship anyway?'); }
        }, 1000);
        ctx.cleanup(() => { over = true; clearInterval(iv); });
      },
    },
    {
      id: 'typing', title: 'Commit Typing', blurb: 'Type the command exactly. You have 15 seconds.',
      mount(ctx) {
        const cmds = ['git commit -m "ship it"', 'git push origin main', 'npm run build && npm test', 'adb install -r app-debug.apk', 'pytest -q --maxfail=1', 'git rebase -i HEAD~3', './gradlew assembleDebug'];
        const cmd = pick(cmds);
        ctx.root.innerHTML = '<div class="g-type"><div class="g-cmd" aria-live="off"></div><input class="g-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the command shown" placeholder="type here…" /><p class="g-hint">paste is disabled · case sensitive</p></div>';
        const out = ctx.root.querySelector('.g-cmd');
        const input = ctx.root.querySelector('.g-input');
        let time = 15, over = false;
        const render = () => {
          const v = input.value;
          out.innerHTML = '<span style="color:#7b84ad">$ </span>' + cmd.split('').map((ch, i) => {
            const c = ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch;
            const cls = i < v.length ? (v[i] === ch ? 'ok' : 'bad') : (i === v.length ? 'cur' : '');
            return `<span class="${cls}">${c}</span>`;
          }).join('');
          ctx.status(`${time}s`);
          if (v === cmd && !over) { over = true; ctx.win(); }
        };
        input.addEventListener('input', render);
        input.addEventListener('paste', (e) => e.preventDefault());
        render();
        setTimeout(() => input.focus(), 60);
        const iv = setInterval(() => {
          if (over) return;
          time--; render();
          if (time <= 0) { over = true; ctx.lose('Command timed out. Too slow for CI!'); }
        }, 1000);
        ctx.cleanup(() => { over = true; clearInterval(iv); });
      },
    },
    {
      id: 'memory', title: 'Memory Match', blurb: 'Match all 6 pairs of tech icons in 40 seconds.',
      mount(ctx) {
        const icons = ['🐍', '🎯', '🧩', '🔷', '⚡', '🧠'];
        const deck = icons.concat(icons).sort(() => Math.random() - 0.5);
        const grid = document.createElement('div');
        grid.className = 'g-mem';
        ctx.root.appendChild(grid);
        let first = null, lock = false, matched = 0, time = 40, over = false, moves = 0;
        const upd = () => ctx.status(`${matched}/6 · ${time}s`);
        deck.forEach((icon) => {
          const c = document.createElement('button');
          c.type = 'button';
          c.className = 'g-card';
          c.setAttribute('aria-label', 'Hidden card');
          c.innerHTML = `<span class="front">?</span><span class="back">${icon}</span>`;
          c.addEventListener('click', () => {
            if (lock || over || c.classList.contains('flip') || c.classList.contains('done')) return;
            c.classList.add('flip');
            if (!first) { first = c; return; }
            moves++;
            if (first.querySelector('.back').textContent === icon) {
              first.classList.add('done'); c.classList.add('done'); matched++; first = null; upd();
              if (matched === 6 && !over) { over = true; ctx.win(); }
            } else {
              lock = true;
              const a = first; first = null;
              setTimeout(() => { a.classList.remove('flip'); c.classList.remove('flip'); lock = false; }, 650);
            }
          });
          grid.appendChild(c);
        });
        upd();
        const iv = setInterval(() => {
          if (over) return;
          time--; upd();
          if (time <= 0) { over = true; ctx.lose('Out of time. Your RAM forgot.'); }
        }, 1000);
        ctx.cleanup(() => { over = true; clearInterval(iv); });
      },
    },
    {
      id: 'reaction', title: 'Deploy Reflex', blurb: 'Click when it turns green. Beat 700ms three times.',
      mount(ctx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'g-react';
        ctx.root.appendChild(btn);
        let wins = 0, state = 'idle', t0 = 0, timer = 0, over = false, left = 40;
        const upd = () => ctx.status(`${wins}/3 · ${left}s`);

        function arm() {
          state = 'wait';
          btn.className = 'g-react';
          btn.innerHTML = 'Wait for green…<small>don’t click yet</small>';
          timer = setTimeout(() => { state = 'go'; btn.classList.add('go'); btn.innerHTML = 'DEPLOY! 🚀'; t0 = performance.now(); }, rand(900, 2600));
        }
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (over) return;
          if (state === 'idle') { arm(); return; }
          if (state === 'wait') {
            clearTimeout(timer); state = 'idle';
            btn.className = 'g-react early';
            btn.innerHTML = 'Too early! 😅<small>click to retry the round</small>';
            return;
          }
          if (state === 'go') {
            const ms = Math.round(performance.now() - t0);
            if (ms <= 700) {
              wins++; upd();
              if (wins >= 3) { over = true; ctx.win(); return; }
              state = 'idle'; btn.className = 'g-react show';
              btn.innerHTML = `${ms}ms ✓<small>nice · click for the next round</small>`;
            } else {
              state = 'idle'; btn.className = 'g-react early';
              btn.innerHTML = `${ms}ms, too slow<small>click to retry the round</small>`;
            }
          }
        });
        btn.innerHTML = 'Start<small>click to begin round 1</small>';
        upd();
        const iv = setInterval(() => {
          if (over) return;
          left--; upd();
          if (left <= 0) { over = true; clearTimeout(timer); ctx.lose('Deploy window closed.'); }
        }, 1000);
        ctx.cleanup(() => { over = true; clearInterval(iv); clearTimeout(timer); });
      },
    },
    {
      id: 'catcher', title: 'Commit Catcher', blurb: 'Catch 10 ✅ commits. Dodge the 🐛 bugs (3 lives). Mouse, touch or arrow keys.',
      mount(ctx) {
        const arena = document.createElement('div');
        arena.className = 'g-catch';
        arena.innerHTML = '<div class="g-lives"></div><div class="g-basket">main</div>';
        ctx.root.appendChild(arena);
        const basket = arena.querySelector('.g-basket');
        const livesEl = arena.querySelector('.g-lives');
        let W = arena.clientWidth, H = arena.clientHeight;
        let bx = W / 2, caught = 0, lives = 3, over = false, spawnT = 0, last = performance.now(), raf = 0;
        const need = 10, items = [], keys = {};
        const upd = () => { ctx.status(`${caught}/${need}`); livesEl.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives); };
        upd();

        const move = (clientX) => { const r = arena.getBoundingClientRect(); bx = Math.min(Math.max(clientX - r.left, 42), r.width - 42); };
        arena.addEventListener('pointermove', (e) => move(e.clientX));
        arena.addEventListener('pointerdown', (e) => move(e.clientX));
        const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } };
        const ku = (e) => { delete keys[e.key]; };
        window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

        function frame(now) {
          if (over) return;
          const dt = Math.min(now - last, 40); last = now;
          W = arena.clientWidth; H = arena.clientHeight;
          if (keys.ArrowLeft) bx -= dt * 0.45;
          if (keys.ArrowRight) bx += dt * 0.45;
          bx = Math.min(Math.max(bx, 42), W - 42);
          basket.style.transform = `translateX(${bx - 42}px)`;
          spawnT -= dt;
          if (spawnT <= 0) {
            spawnT = rand(380, 700);
            const bug = Math.random() < 0.38;
            const el = document.createElement('span');
            el.className = 'g-fall';
            el.textContent = bug ? '🐛' : '✅';
            arena.appendChild(el);
            items.push({ el, bug, x: rand(20, Math.max(40, W - 40)), y: -30, v: rand(0.17, 0.3) });
          }
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.y += it.v * dt;
            it.el.style.transform = `translate(${it.x - 14}px, ${it.y}px)`;
            const hit = it.y > H - 56 && it.y < H - 10 && Math.abs(it.x - bx) < 46;
            if (hit) {
              if (it.bug) { lives--; ctx.status('Bug in prod! − 1 life', true); } else caught++;
              it.el.remove(); items.splice(i, 1); upd();
              if (caught >= need) { over = true; ctx.win(); return; }
              if (lives <= 0) { over = true; ctx.lose('Production is down. Rollback!'); return; }
            } else if (it.y > H) { it.el.remove(); items.splice(i, 1); }
          }
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
        ctx.cleanup(() => { over = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
      },
    },
  ];

  /* ---------- arcade modal ---------- */
  function closeArcade() {
    if (!current) return;
    current.cleanups.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
    current.overlay.remove();
    document.removeEventListener('keydown', current.onKey, true);
    document.body.style.overflow = current.prevOverflow;
    const back = current.returnFocus;
    current = null;
    if (back && back.focus) back.focus();
  }

  function openArcade(url, trigger) {
    if (current) closeArcade();
    const name = repoName(url);
    const overlay = document.createElement('div');
    overlay.className = 'arcade';
    overlay.innerHTML = `
      <div class="arcade-win" role="dialog" aria-modal="true" aria-label="Minigame to unlock ${name}">
        <div class="arcade-bar">
          <div class="traffic-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="arcade-title">arcade.exe &mdash; unlock ${name}</div>
          <a class="arcade-skip" data-nogame href="${url}" target="_blank" rel="noopener noreferrer">skip &rarr; open repo</a>
        </div>
        <div class="arcade-head"><div><h3></h3><p></p></div><span class="g-status">ready</span></div>
        <div class="arcade-body"></div>
        <div class="arcade-foot">
          <label><input type="checkbox" id="arcade-always" /> always skip games</label>
          <button type="button" id="arcade-close">close (Esc)</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const body = overlay.querySelector('.arcade-body');
    const statusEl = overlay.querySelector('.g-status');
    const state = { overlay, cleanups: [], returnFocus: trigger || document.activeElement, prevOverflow: document.body.style.overflow, onKey: null };
    document.body.style.overflow = 'hidden';
    current = state;

    state.onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeArcade(); }
    };
    document.addEventListener('keydown', state.onKey, true);
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) closeArcade(); });
    overlay.querySelector('#arcade-close').addEventListener('click', closeArcade);
    overlay.querySelector('.traffic-dots span').addEventListener('click', closeArcade);
    overlay.querySelector('#arcade-always').addEventListener('change', (e) => {
      skipAll = e.target.checked; store.set(SKIP_KEY, skipAll ? '1' : '0'); syncDock();
    });

    function startRound() {
      state.cleanups.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
      state.cleanups = [];
      body.innerHTML = '';
      const pool = GAMES.filter((g) => g.id !== lastGame);
      const game = pick(pool);
      lastGame = game.id;
      overlay.querySelector('h3').textContent = game.title;
      overlay.querySelector('.arcade-head p').textContent = game.blurb;
      statusEl.className = 'g-status'; statusEl.textContent = 'ready';
      let done = false;

      const ctx = {
        root: body,
        status(text, warn) {
          statusEl.textContent = text;
          statusEl.classList.toggle('warn', !!warn);
          if (warn) setTimeout(() => statusEl.classList.remove('warn'), 450);
        },
        cleanup(fn) { state.cleanups.push(fn); },
        win() {
          if (done) return; done = true;
          recordWin(game.id, url);
          const r = body.getBoundingClientRect();
          confetti(r.left + r.width / 2, r.top + r.height / 3, 46);
          showResult(true, 'Repo unlocked. Go have a look.');
        },
        lose(msg) { if (done) return; done = true; showResult(false, msg); },
      };

      function showResult(win, msg) {
        state.cleanups.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
        state.cleanups = [];
        const res = document.createElement('div');
        res.className = `g-result ${win ? 'win' : 'lose'}`;
        res.innerHTML = win
          ? `<h4>ACCESS GRANTED ✓</h4><p>${msg}</p><div class="g-actions"><a class="g-btn primary" data-nogame href="${url}" target="_blank" rel="noopener noreferrer">Open ${name} ↗</a><button type="button" class="g-btn" data-again>Play another</button></div>`
          : `<h4>Compile failed ✗</h4><p>${msg}</p><div class="g-actions"><button type="button" class="g-btn lime" data-again>Try a new game</button><a class="g-btn" data-nogame href="${url}" target="_blank" rel="noopener noreferrer">Skip &amp; open anyway ↗</a></div>`;
        body.appendChild(res);
        res.querySelector('[data-again]').addEventListener('click', startRound);
        (win ? res.querySelector('a') : res.querySelector('[data-again]')).focus();
      }

      game.mount(ctx);
    }
    startRound();
  }

  /* ---------- link interception ---------- */
  function mark() {
    document.querySelectorAll('a[href]').forEach((a) => {
      if (a.dataset.nogame !== undefined || !isRepoLink(a)) return;
      if (!a.hasAttribute('data-game')) {
        a.setAttribute('data-game', '');
        if (!a.title) a.title = 'Beat a tiny minigame to open (or hold Ctrl/Cmd to skip)';
      }
    });
  }
  mark();
  // the live GitHub chips are injected after a network call
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.dataset.nogame !== undefined || a.closest('.arcade') || !isRepoLink(a)) return;
    if (skipAll || reduce.matches) return; // go straight to GitHub
    e.preventDefault();
    openArcade(a.href, a);
  });

  /* ---------- dock wiring ---------- */
  function syncDock() {
    const btn = document.getElementById('dock-games');
    const label = document.getElementById('dock-games-label');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(!skipAll));
    if (label) label.textContent = skipAll ? 'Games off' : 'Games on';
  }
  const gamesBtn = document.getElementById('dock-games');
  if (gamesBtn) gamesBtn.addEventListener('click', () => {
    skipAll = !skipAll; store.set(SKIP_KEY, skipAll ? '1' : '0'); syncDock();
    toast(skipAll ? 'Games off: repo links open directly.' : 'Games on: repos are guarded by minigames.');
  });
  const surprise = document.getElementById('dock-surprise');
  if (surprise) surprise.addEventListener('click', () => {
    const urls = allRepoUrls();
    if (!urls.length) return;
    const url = pick(urls);
    if (reduce.matches) { window.open(url, '_blank', 'noopener'); return; }
    openArcade(url, surprise); // "surprise me" always plays, even if link games are skipped
  });
  syncDock();
  renderScore(false);
  window.addEventListener('load', () => renderScore(false));
  window.__arcade = { open: openArcade, close: closeArcade, games: GAMES.map((g) => g.id) };
})();
