// 0. Shared helpers (reduced-motion flag, confetti, floating emoji)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

function confettiBurst(x, y, count = 22) {
  if (prefersReducedMotion.matches) return;
  const colors = ['#1f3dff', '#c8f169', '#ff66c4', '#141414', '#ffd23f'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('span');
    const size = 6 + Math.random() * 7;
    bit.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size * 1.5}px;` +
      `background:${colors[i % colors.length]};border-radius:2px;pointer-events:none;z-index:300;`;
    document.body.appendChild(bit);
    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 150;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 60;
    const anim = bit.animate(
      [
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 720 - 360}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 140}px)) rotate(${Math.random() * 900 - 450}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)' }
    );
    anim.onfinish = () => bit.remove();
  }
}

function floatEmoji(x, y, emoji, count = 6) {
  if (prefersReducedMotion.matches) return;
  for (let i = 0; i < count; i++) {
    const e = document.createElement('span');
    e.textContent = emoji;
    e.style.cssText = `position:fixed;left:${x}px;top:${y}px;font-size:${16 + Math.random() * 14}px;pointer-events:none;z-index:300;`;
    document.body.appendChild(e);
    const dx = (Math.random() - 0.5) * 120;
    const anim = e.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% - 40px)) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${110 + Math.random() * 90}px)) scale(.9) rotate(${dx / 4}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 500, delay: i * 55, easing: 'ease-out', fill: 'backwards' }
    );
    anim.onfinish = () => e.remove();
  }
}

// 1. Copy email pill in floating nav (turns green with a drawn check, like deckerj)
const copyBtn = document.getElementById('copy-email-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'ahamviraj@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.classList.remove('copied');
      void copyBtn.offsetWidth;
      copyBtn.classList.add('copied');
      const r = copyBtn.getBoundingClientRect();
      confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => copyBtn.classList.remove('copied'), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

// 2. Hero clickable speech-bubble sticker
const speechBtn = document.getElementById('speech-btn');
const speechText = document.getElementById('speech-text');
const speechSub = document.getElementById('speech-sub');
const quips = [
  { text: "Hi, I'm Veeraj", sub: 'click me' },
  { text: 'Yes, it runs on Termux.', sub: 'Android CLI' },
  { text: 'mDNS > USB cables.', sub: 'ViShare Quick' },
  { text: '11+ hand gestures.', sub: 'PalmRig' },
  { text: 'NIOS Class XI + shipping.', sub: 'Lucknow' },
];
let quipIdx = 0;

if (speechBtn) {
  speechBtn.addEventListener('click', () => {
    quipIdx = (quipIdx + 1) % quips.length;
    speechText.textContent = quips[quipIdx].text;
    speechSub.textContent = quips[quipIdx].sub;
    speechBtn.classList.remove('is-clicked');
    void speechBtn.offsetWidth;
    speechBtn.classList.add('is-clicked');
  });
}

// 3. Interactive "How I Ship" stage switcher
const stageData = {
  idea: {
    title: 'ViShare Quick \u00b7 mDNS Peer Discovery',
    badge: '01 \u00b7 friction',
    focus: 'Cross-platform file sharing without cables',
    stack: 'Python \u00b7 mDNS \u00b7 JS',
    terminal: `$ vishare --discover\n> Scanning local subnet via mDNS...\n> Found peer: Pixel-Android (Quick Share proto)\n> Ready to pair.`,
    n1: 'Works on Windows & Linux without cloud uploads.',
    n2: 'Automated pytest suite + Windows installer.',
    caption: "<strong>Spot the friction.</strong> <span>Every project starts as an annoyance I can't ignore. Here, a few of them.</span>",
  },
  vibecode: {
    title: "Let's See \u00b7 UnsaidTalks Hackathon",
    badge: '02 \u00b7 vibe-code',
    focus: 'AI-powered career guidance web app',
    stack: 'TypeScript \u00b7 Next.js \u00b7 Supabase',
    terminal: `$ npm run dev\n> Next.js 16 + Tailwind v4 ready\n> Connected @google/genai + Supabase auth\n> Rapidly iterating UI flows...`,
    n1: 'Shipped full-stack MVP under hackathon clock.',
    n2: 'Clean TypeScript schemas with Zod validation.',
    caption: "<strong>Vibe-code fast.</strong> <span>AI speeds up the typing; I decide what's worth building. The notes turn into tasks.</span>",
  },
  device: {
    title: 'Whats Vi App \u00b7 Jetpack Compose',
    badge: '03 \u00b7 device test',
    focus: 'Native Compose shell over WhatsApp Web',
    stack: 'Kotlin \u00b7 Compose \u00b7 WebView',
    terminal: `$ ./gradlew :app:installDebug\n> Installing multi-module APK (app/core/design/engine)\n> Attached hidden WebView session\n> Reading Store state on device.`,
    n1: 'Tested directly on real Android hardware via ADB.',
    n2: 'Separated engine & design into clean Gradle modules.',
    caption: "<strong>Test on real hardware.</strong> <span>Emulators lie. A real Android phone and an ADB cable don't.</span>",
  },
  ship: {
    title: "Vi's Quick Ball \u00b7 Open Source Release",
    badge: '04 \u00b7 shipped \u2713',
    focus: 'Ad-free assistive floating ball for Android',
    stack: 'Kotlin \u00b7 Overlays \u00b7 GPL-3.0',
    terminal: `$ git push origin main\n> LICENSE: GPL-3.0-only\n> Fastlane & F-Droid metadata ready\n> Repo live on github.com/ahamviraj/visquickball`,
    n1: 'Zero ads, zero trackers, clean overlay permissions.',
    n2: 'Documented for open-source contributors.',
    caption: "<strong>Open source it.</strong> <span>Licence, docs, release. If it fixed my itch, it might fix yours.</span>",
  },
};

// Types the terminal output character by character when the stage changes
let termTypeToken = 0;
function typeTerminal(el, text) {
  const token = ++termTypeToken;
  if (!el) return;
  if (prefersReducedMotion.matches) { el.textContent = text; return; }
  el.textContent = '';
  el.classList.add('typing');
  let i = 0;
  const step = () => {
    if (token !== termTypeToken) return;
    i = Math.min(i + 2, text.length);
    el.textContent = text.slice(0, i);
    if (i < text.length) setTimeout(step, 14);
    else el.classList.remove('typing');
  };
  step();
}

const stageOrder = ['idea', 'vibecode', 'device', 'ship'];
const stagePills = document.querySelectorAll('.stage-pill');
const labSection = document.getElementById('lab');
const labWindow = document.getElementById('lab-window');
const labProgressFill = document.getElementById('lab-progress-fill');
let activeStageKey = 'idea';
let labClickLockUntil = 0;

function setLabStage(key, progressPct = null) {
  const data = stageData[key];
  if (!data) return;

  const idx = stageOrder.indexOf(key);
  if (labProgressFill) {
    const pct = progressPct !== null ? progressPct : ((idx + 1) / stageOrder.length) * 100;
    labProgressFill.style.width = `${pct}%`;
  }

  if (key === activeStageKey) return;
  activeStageKey = key;

  stagePills.forEach((p) => {
    const isCurrent = p.dataset.stage === key;
    p.classList.toggle('active', isCurrent);
    p.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
  });

  if (labWindow) {
    labWindow.dataset.stage = key;
    labWindow.classList.remove('stage-pulse');
    void labWindow.offsetWidth;
    labWindow.classList.add('stage-pulse');
  }

  // the floating friction notes reorganise themselves per stage (CSS keys off this)
  const labStageEl = document.getElementById('lab-stage');
  if (labStageEl) labStageEl.dataset.stage = key;

  const captionEl = document.getElementById('lab-caption');
  if (captionEl && data.caption) {
    captionEl.innerHTML = data.caption;
    captionEl.classList.remove('swap');
    void captionEl.offsetWidth;
    captionEl.classList.add('swap');
  }

  document.getElementById('lab-title').textContent = data.title;
  document.getElementById('lab-badge').textContent = data.badge;
  document.getElementById('lab-focus').textContent = data.focus;
  document.getElementById('lab-stack').textContent = data.stack;
  typeTerminal(document.getElementById('lab-terminal'), data.terminal);
  document.querySelector('#lab-note-1 p').textContent = data.n1;
  document.querySelector('#lab-note-2 p').textContent = data.n2;
}

stagePills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const key = pill.dataset.stage;
    const idx = stageOrder.indexOf(key);
    setLabStage(key);

    if (
      labSection &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const rect = labSection.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const scrollable = Math.max(labSection.offsetHeight - window.innerHeight, 0);
      if (scrollable > 80 && idx >= 0) {
        labClickLockUntil = Date.now() + 650;
        const targetY = sectionTop + (idx / Math.max(stageOrder.length - 1, 1)) * scrollable;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  });
});

(function initStickyLabScroll() {
  if (!labSection) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let labTicking = false;

  function updateLabOnScroll() {
    labTicking = false;
    if (reducedMotion.matches) return;
    if (Date.now() < labClickLockUntil) return;

    const rect = labSection.getBoundingClientRect();
    const scrollable = labSection.offsetHeight - window.innerHeight;
    if (scrollable <= 80) return;

    const raw = Math.min(Math.max(-rect.top / scrollable, 0), 1);
    const stageIdx = Math.min(Math.floor(raw * stageOrder.length), stageOrder.length - 1);
    const pct = 25 + raw * 75;
    setLabStage(stageOrder[stageIdx], pct);
  }

  function requestLabTick() {
    if (!labTicking) {
      labTicking = true;
      window.requestAnimationFrame(updateLabOnScroll);
    }
  }

  window.addEventListener('scroll', requestLabTick, { passive: true });
  window.addEventListener('touchmove', requestLabTick, { passive: true });
})();

// 4. Craft Card Micro-Interactions
const pingBtn = document.getElementById('ping-btn');
const mdnsStatus = document.getElementById('mdns-status');
if (pingBtn) {
  pingBtn.addEventListener('click', () => {
    mdnsStatus.textContent = '12ms \u00b7 Paired \u2713';
    setTimeout(() => {
      mdnsStatus.textContent = 'mDNS ready';
    }, 2000);
  });
}

document.querySelectorAll('.g-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.g-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('gesture-readout').innerHTML = btn.dataset.gesture;
  });
});

const dockToggle = document.getElementById('dock-toggle');
const dockBall = document.getElementById('dock-ball');
const dockState = document.getElementById('dock-state');
if (dockToggle) {
  dockToggle.addEventListener('click', () => {
    const isLeft = dockBall.classList.toggle('left-edge');
    dockState.textContent = isLeft ? 'Docked: Left Edge' : 'Docked: Right Edge';
  });
}

// Hold to Ship spring button
const holdBtn = document.getElementById('hold-ship-btn');
const holdFill = document.getElementById('hold-fill');
const holdLabel = document.getElementById('hold-label');
const shipCounter = document.getElementById('ship-counter');
let holdTimer = null;
let progress = 0;
let shippedCount = 0;

function resetHold() {
  clearInterval(holdTimer);
  holdTimer = null;
  progress = 0;
  if (holdFill) holdFill.style.width = '0%';
  if (holdLabel) holdLabel.textContent = 'Hold to ship';
}

function startHold() {
  if (holdTimer) return;
  holdLabel.textContent = 'Shipping...';
  holdTimer = setInterval(() => {
    progress += 8;
    holdFill.style.width = `${Math.min(progress, 100)}%`;
    if (progress >= 100) {
      clearInterval(holdTimer);
      holdTimer = null;
      shippedCount += 1;
      shipCounter.textContent = `${shippedCount} build${shippedCount > 1 ? 's' : ''} shipped this session`;
      holdLabel.textContent = 'Shipped \u2713';
      const hb = holdBtn.getBoundingClientRect();
      confettiBurst(hb.left + hb.width / 2, hb.top + hb.height / 2, 30);
      floatEmoji(hb.left + hb.width / 2, hb.top, '\ud83d\ude80', 4);
      setTimeout(resetHold, 900);
    }
  }, 30);
}

if (holdBtn) {
  holdBtn.addEventListener('mousedown', startHold);
  holdBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startHold(); });
  window.addEventListener('mouseup', () => { if (progress < 100) resetHold(); });
  window.addEventListener('touchend', () => { if (progress < 100) resetHold(); });
}

// 5. Project Category Filters
const filterButtons = document.querySelectorAll('.filter-btn');
const filterTargets = document.querySelectorAll('.project-card, .featured-dark-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    filterTargets.forEach((card) => {
      const cats = (card.dataset.category || '').split(' ');
      if (filter === 'all' || cats.includes(filter)) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// 6. Auto-Layout Knolling Playground
//    - scroll it into view and everything tidies itself (auto layout)
//    - drag any chip to make a mess, click for a surprise, "Clean up" calls the vacuum
const knollItems = {
  tools: [
    'Python', 'Kotlin', 'Jetpack Compose', 'TypeScript',
    'Next.js', 'OpenCV', 'MediaPipe', 'Supabase',
    'Docker', 'Smali / ADB', 'Termux', 'Vibe-Coding',
  ],
  focus: [
    'Local AI Models', 'Android Internals', 'mDNS Networking',
    'Gesture OS Control', 'Offline-First Apps', 'Open Source',
  ],
};

const knollEmoji = {
  Python: '🐍', Kotlin: '🎯', 'Jetpack Compose': '🧩', TypeScript: '🔷',
  'Next.js': '▲', OpenCV: '👁️', MediaPipe: '✋', Supabase: '⚡',
  Docker: '🐳', 'Smali / ADB': '🔧', Termux: '📟', 'Vibe-Coding': '🎧',
  'Local AI Models': '🧠', 'Android Internals': '🤖', 'mDNS Networking': '📡',
  'Gesture OS Control': '🖱️', 'Offline-First Apps': '📴', 'Open Source': '🌍',
};

const knollQuips = {
  Python: 'venv activated',
  Kotlin: 'Gradle synced',
  'Jetpack Compose': 'recomposition: 0ms',
  TypeScript: 'tsc --noEmit ✓',
  'Next.js': 'App Router ready',
  OpenCV: '60fps frame loop',
  MediaPipe: '11+ gestures tracked',
  Supabase: 'RLS policies active',
  Docker: 'container healthy',
  'Smali / ADB': 'adb devices: 1',
  Termux: 'pkg upgrade ready',
  'Vibe-Coding': 'vibe mode: on',
  'Local AI Models': 'running offline',
  'Android Internals': 'APK inspected',
  'mDNS Networking': 'peer discovered',
  'Gesture OS Control': 'cursor locked',
  'Offline-First Apps': 'zero cloud needed',
  'Open Source': 'GPL-3.0 shipped',
};

const knollCanvas = document.getElementById('knoll-canvas');
const knollStage = document.getElementById('knoll-stage');
const vacuumEl = document.getElementById('vacuum');
const autoLayoutBtn = document.getElementById('auto-layout-btn');
const cleanupBtn = document.getElementById('cleanup-btn');
let currentMode = 'tools';
let vacuumBusy = false;

function updateCleanupVisibility() {
  if (!cleanupBtn || !knollCanvas) return;
  const hasToasts = knollCanvas.querySelectorAll('.knoll-toast:not(.sucked)').length > 0;
  cleanupBtn.classList.toggle('hidden', !hasToasts);
}

// A little cartoon vacuum rolls across the canvas and sucks up every toast it passes
function sweepKnollToasts() {
  if (!knollCanvas) return;
  const toasts = Array.from(knollCanvas.querySelectorAll('.knoll-toast'));
  if (cleanupBtn) cleanupBtn.classList.add('hidden');
  if (toasts.length === 0 || vacuumBusy) return;

  if (!vacuumEl || prefersReducedMotion.matches) {
    toasts.forEach((t) => t.remove());
    return;
  }

  vacuumBusy = true;
  vacuumEl.classList.remove('run');
  void vacuumEl.offsetWidth;
  vacuumEl.classList.add('run');

  const started = performance.now();
  function tick() {
    const vr = vacuumEl.getBoundingClientRect();
    const mouthX = vr.left + vr.width * 0.18;
    toasts.forEach((t) => {
      if (t.classList.contains('sucked') || !t.isConnected) return;
      const tr = t.getBoundingClientRect();
      if (tr.left + tr.width / 2 >= mouthX - 10 && tr.left <= mouthX + 120) {
        t.style.setProperty('--sx', `${mouthX - tr.left - tr.width / 2}px`);
        t.style.setProperty('--sy', `${vr.bottom - tr.top - 40}px`);
        t.classList.add('sucked');
        setTimeout(() => t.remove(), 460);
      }
    });
    if (performance.now() - started < 2400) requestAnimationFrame(tick);
    else {
      toasts.forEach((t) => t.remove());
      vacuumEl.classList.remove('run');
      vacuumBusy = false;
      updateCleanupVisibility();
    }
  }
  requestAnimationFrame(tick);
}

function spawnKnollToast(itemEl, label) {
  if (!knollCanvas) return;
  const msg = knollQuips[label] || `${label}: active`;
  const toast = document.createElement('span');
  toast.className = 'knoll-toast';
  toast.textContent = msg;

  const canvasRect = knollCanvas.getBoundingClientRect();
  const itemRect = itemEl.getBoundingClientRect();
  const left = Math.min(
    Math.max(itemRect.left - canvasRect.left + (Math.random() * 28 - 14), 14),
    Math.max(canvasRect.width - 170, 14)
  );
  const top = Math.min(
    Math.max(itemRect.top - canvasRect.top - 16 + (Math.random() * 16 - 8), 10),
    Math.max(canvasRect.height - 40, 10)
  );
  const tilt = (Math.random() * 10 - 5).toFixed(1);

  toast.style.left = `${left}px`;
  toast.style.top = `${top}px`;
  toast.style.setProperty('--tr', `${tilt}deg`);
  knollCanvas.appendChild(toast);

  const existing = knollCanvas.querySelectorAll('.knoll-toast:not(.sucked)');
  if (existing.length > 8) {
    existing[0].remove();
  }
  updateCleanupVisibility();
}

// Each chip gets a random "mess" offset (used while Auto layout is off) plus a drag offset
function attachKnollDrag(el, label) {
  let startX = 0, startY = 0, baseX = 0, baseY = 0, moved = false, dragging = false;

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    baseX = parseFloat(el.style.getPropertyValue('--ox')) || 0;
    baseY = parseFloat(el.style.getPropertyValue('--oy')) || 0;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved) {
      moved = true;
      el.classList.add('is-dragging');
      // dragging makes a mess: leave Auto layout (without re-scattering the others)
      if (knollCanvas.classList.contains('aligned')) setAutoLayout(false, { keepOffsets: true, keepMess: true });
    }
    el.style.setProperty('--ox', `${baseX + dx}px`);
    el.style.setProperty('--oy', `${baseY + dy}px`);
  });

  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('is-dragging');
    try { el.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    if (!moved) {
      spawnKnollToast(el, label);
      const r = el.getBoundingClientRect();
      floatEmoji(r.left + r.width / 2, r.top, knollEmoji[label] || '✨', 5);
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function randomMess() {
  const sign = () => (Math.random() < 0.5 ? -1 : 1);
  return {
    mx: sign() * (10 + Math.random() * 26),
    my: sign() * (6 + Math.random() * 34),
    mr: sign() * (3 + Math.random() * 11),
  };
}

function setAutoLayout(on, opts = {}) {
  if (!knollCanvas) return;
  knollCanvas.classList.toggle('aligned', on);
  if (autoLayoutBtn) autoLayoutBtn.classList.toggle('active', on);
  if (on && !opts.keepOffsets) {
    knollCanvas.querySelectorAll('.knoll-item').forEach((el) => {
      el.style.setProperty('--ox', '0px');
      el.style.setProperty('--oy', '0px');
    });
  }
  if (!on && !opts.keepMess) {
    knollCanvas.querySelectorAll('.knoll-item').forEach((el) => {
      const m = randomMess();
      el.style.setProperty('--mx', `${m.mx}px`);
      el.style.setProperty('--my', `${m.my}px`);
      el.style.setProperty('--mr', `${m.mr}deg`);
    });
  }
  if (on) sweepKnollToasts();
}

function renderKnoll(mode, startAligned = false) {
  if (!knollCanvas) return;
  knollCanvas.innerHTML = '';
  knollCanvas.classList.toggle('aligned', startAligned);
  if (autoLayoutBtn) autoLayoutBtn.classList.toggle('active', startAligned);
  updateCleanupVisibility();
  knollItems[mode].forEach((label, idx) => {
    const el = document.createElement('div');
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.className = 'knoll-item';
    const m = randomMess();
    el.style.setProperty('--mx', `${m.mx}px`);
    el.style.setProperty('--my', `${m.my}px`);
    el.style.setProperty('--mr', `${m.mr}deg`);
    el.style.setProperty('--ox', '0px');
    el.style.setProperty('--oy', '0px');
    el.innerHTML = `<span class="knoll-index">${String(idx + 1).padStart(2, '0')}</span><span class="knoll-emoji" aria-hidden="true">${knollEmoji[label] || ''}</span>${label}`;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spawnKnollToast(el, label); }
    });
    attachKnollDrag(el, label);
    knollCanvas.appendChild(el);
  });
}

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    currentMode = btn.dataset.mode;
    renderKnoll(currentMode, knollCanvas.classList.contains('aligned'));
  });
});

if (autoLayoutBtn) {
  autoLayoutBtn.addEventListener('click', () => {
    setAutoLayout(!knollCanvas.classList.contains('aligned'));
  });
}

if (cleanupBtn) {
  cleanupBtn.addEventListener('click', sweepKnollToasts);
}

renderKnoll(currentMode, false);

// Scroll it into view -> everything tidies itself up (once), like deckerj's "scroll to tidy up"
(function initKnollAutoTidy() {
  if (!knollCanvas || !('IntersectionObserver' in window) || prefersReducedMotion.matches) {
    setAutoLayout(true);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      io.disconnect();
      setTimeout(() => setAutoLayout(true), 450);
    }
  }, { threshold: 0.55 });
  io.observe(knollCanvas);
})();

// 7. Live IST Clock in Cobalt Footer
function updateISTClock() {
  const el = document.getElementById('ist-time');
  if (!el) return;
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  el.textContent = `${formatted} IST`;
}
updateISTClock();
setInterval(updateISTClock, 30000);

// 8. Live GitHub Pulse
async function loadGitHubPulse() {
  const reposEl = document.getElementById('gh-repos');
  const followersEl = document.getElementById('gh-followers');
  const recentEl = document.getElementById('gh-recent');

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/ahamviraj'),
      fetch('https://api.github.com/users/ahamviraj/repos?sort=pushed&per_page=4'),
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error('API limit');

    const user = await userRes.json();
    const repos = await reposRes.json();
    if (typeof user.public_repos === 'number') reposEl.textContent = user.public_repos;
    if (typeof user.followers === 'number') followersEl.textContent = user.followers;

    if (Array.isArray(repos) && repos.length > 0) {
      recentEl.innerHTML = '';
      repos.slice(0, 4).forEach((repo) => {
        const a = document.createElement('a');
        a.className = 'recent-chip';
        a.href = repo.html_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = repo.language ? `${repo.name} (${repo.language})` : repo.name;
        recentEl.appendChild(a);
      });
    }
  } catch {
    if (followersEl.textContent === '\u2014') followersEl.textContent = 'Active';
    recentEl.innerHTML = `
      <a class="recent-chip" href="https://github.com/ahamviraj/ViShare_Quick" target="_blank" rel="noopener noreferrer">ViShare_Quick (Python)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/PalmRig" target="_blank" rel="noopener noreferrer">PalmRig (Python)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/lets-see" target="_blank" rel="noopener noreferrer">lets-see (TypeScript)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/whats-vi-app" target="_blank" rel="noopener noreferrer">whats-vi-app (Kotlin)</a>
    `;
  }
}

loadGitHubPulse();

// 9. Phase 1: Scroll-Spy Active Nav Pill & Hero Portrait Parallax
(function initPhase1Scroll() {
  const navLinks = Array.from(document.querySelectorAll('.center-nav .nav-link[href^="#"]'));
  const sectionIds = navLinks.map((link) => link.getAttribute('href').slice(1));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navIndicator = document.getElementById('nav-indicator');
  let activeNavLink = null;

  // the dark "active" pill slides between links instead of snapping
  function moveNavIndicator() {
    if (!navIndicator) return;
    if (!activeNavLink) {
      navIndicator.classList.remove('on');
      return;
    }
    navIndicator.style.width = `${activeNavLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeNavLink.offsetLeft}px)`;
    navIndicator.classList.add('on');
  }

  function setActiveNav(id) {
    let found = null;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isMatch);
      if (isMatch) found = link;
    });
    if (found !== activeNavLink) {
      activeNavLink = found;
      moveNavIndicator();
    }
  }
  window.addEventListener('resize', moveNavIndicator, { passive: true });

  if (sections.length > 0 && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        });

        if (window.scrollY < 140) {
          setActiveNav('');
          return;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
          setActiveNav('contact');
          return;
        }

        const firstVisible = sectionIds.find((id) => visible.has(id));
        if (firstVisible) {
          setActiveNav(firstVisible);
        }
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // Centered sticky portrait sequence:
  // 1) Glasses fly away (0.00 -> 0.25)
  // 2) "This is me VANILLA." quote holds (0.22 -> 0.55)
  // 3) Quote & note exit (0.55 -> 0.72)
  // 4) Face vanishes in particle scatter as #about slides over (0.72 -> 1.00)
  const heroTrack = document.getElementById('hero-portrait-track');
  const portraitStage = document.querySelector('.portrait-stage');
  const faceImg = document.querySelector('.portrait-face');
  const particleCanvas = document.getElementById('portrait-particles');
  const pCtx = particleCanvas ? particleCanvas.getContext('2d') : null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;
  let isVanillaMode = false;
  let faceParticles = [];

  function buildFaceParticles() {
    if (!particleCanvas || faceParticles.length > 0) return;
    const W = particleCanvas.width;
    const H = particleCanvas.height;
    const pts = [];

    if (faceImg && faceImg.complete && faceImg.naturalWidth > 0) {
      try {
        const off = document.createElement('canvas');
        off.width = W;
        off.height = H;
        const octx = off.getContext('2d');
        octx.drawImage(faceImg, 0, 0, W, H);
        const data = octx.getImageData(0, 0, W, H).data;
        const step = 9;
        for (let y = 0; y < H; y += step) {
          for (let x = 0; x < W; x += step) {
            const i = (y * W + x) * 4;
            const a = data[i + 3];
            if (a > 90) {
              const lum = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
              const angle = Math.atan2(y - H * 0.45, x - W * 0.5) + (Math.random() - 0.5) * 0.8;
              const speed = 45 + Math.random() * 140;
              pts.push({
                x,
                y,
                r: 1.4 + Math.random() * 2.2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 40 - Math.random() * 80,
                color: `rgb(${lum},${lum},${lum})`,
              });
            }
          }
        }
      } catch {
        // Fallback below if canvas is tainted under file://
      }
    }

    if (pts.length === 0) {
      for (let i = 0; i < 420; i++) {
        const t = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random());
        const x = W * 0.5 + Math.cos(t) * rad * (W * 0.34);
        const y = H * 0.46 + Math.sin(t) * rad * (H * 0.4);
        const shade = 30 + Math.floor(Math.random() * 140);
        const angle = Math.atan2(y - H * 0.45, x - W * 0.5);
        const speed = 50 + Math.random() * 130;
        pts.push({
          x,
          y,
          r: 1.5 + Math.random() * 2.3,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 50,
          color: `rgb(${shade},${shade},${shade})`,
        });
      }
    }

    faceParticles = pts;
  }

  function renderParticles(p) {
    if (!pCtx || !particleCanvas) return;
    pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    if (p <= 0.01) return;

    if (faceParticles.length === 0) buildFaceParticles();
    const eased = p * p;
    const alpha = Math.max(0, 1 - p * 1.05);
    pCtx.save();
    pCtx.globalAlpha = alpha;
    for (let i = 0; i < faceParticles.length; i++) {
      const pt = faceParticles[i];
      const px = pt.x + pt.vx * eased;
      const py = pt.y + pt.vy * eased;
      pCtx.fillStyle = pt.color;
      pCtx.beginPath();
      pCtx.arc(px, py, pt.r * (1 - p * 0.4), 0, Math.PI * 2);
      pCtx.fill();
    }
    pCtx.restore();
  }

  function syncEdgeNav() {
    if (window.scrollY < 140) {
      setActiveNav('');
    } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      setActiveNav('contact');
    }
  }

  function setVanillaQuote(active) {
    if (active === isVanillaMode) return;
    isVanillaMode = active;
    if (!speechText || !speechSub) return;

    if (active) {
      speechText.textContent = 'This is me Vanilla';
      speechSub.textContent = 'no glasses';
    } else {
      speechText.textContent = quips[quipIdx].text;
      speechSub.textContent = quips[quipIdx].sub;
    }

    if (speechBtn) {
      speechBtn.classList.remove('is-clicked');
      void speechBtn.offsetWidth;
      speechBtn.classList.add('is-clicked');
    }
  }

  const heroEl = document.querySelector('.hero');

  function updateHeroParallax() {
    ticking = false;
    syncEdgeNav();
    // feeds the drifting code snippets in the hero background
    if (heroEl) heroEl.style.setProperty('--scroll-y', Math.round(window.scrollY));
    if (!portraitStage || !heroTrack) return;

    if (reducedMotion.matches) {
      portraitStage.style.setProperty('--glasses-p', '0');
      portraitStage.style.setProperty('--quote-out', '0');
      portraitStage.style.setProperty('--face-p', '0');
      portraitStage.style.setProperty('--me-p', '0');
      renderParticles(0);
      setVanillaQuote(false);
      return;
    }

    const rect = heroTrack.getBoundingClientRect();
    const stageH = portraitStage.offsetHeight || 476;
    const stickyTop = window.innerHeight * 0.5 - stageH * 0.5;
    const pinnedSpan = Math.max(heroTrack.offsetHeight - stageH, 1);
    const pastCenter = Math.max(stickyTop - rect.top, 0);
    const raw = window.scrollY < 10 ? 0 : Math.min(pastCenter / pinnedSpan, 1);

    // 0.00 -> 0.08: hold centered with glasses on
    // 0.08 -> 0.34: glasses fly away
    // 0.30 -> 0.65: "This is me VANILLA." quote holds
    // 0.65 -> 0.78: quote & note fade out
    // 0.78 -> 1.00: face dissolves in particles as #about rises over it
    const glassesP = Math.min(Math.max((raw - 0.08) / 0.26, 0), 1);
    const quoteOut = Math.min(Math.max((raw - 0.65) / 0.13, 0), 1);
    const faceP = Math.min(Math.max((raw - 0.78) / 0.22, 0), 1);

    portraitStage.style.setProperty('--glasses-p', glassesP.toFixed(4));
    portraitStage.style.setProperty('--quote-out', quoteOut.toFixed(4));
    portraitStage.style.setProperty('--face-p', faceP.toFixed(4));

    // "That's me. Here's how I work." fades in once the glasses are gone, out before the face dissolves
    const meIn = Math.min(Math.max((raw - 0.2) / 0.12, 0), 1);
    const meOut = 1 - Math.min(Math.max((raw - 0.66) / 0.12, 0), 1);
    portraitStage.style.setProperty('--me-p', Math.min(meIn, meOut).toFixed(4));

    setVanillaQuote(raw >= 0.3 && raw < 0.78);
    renderParticles(faceP);
  }

  if (faceImg) {
    if (faceImg.complete) buildFaceParticles();
    else faceImg.addEventListener('load', buildFaceParticles, { once: true });
  }

  function requestHeroTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateHeroParallax);
    }
  }

  window.addEventListener('scroll', requestHeroTick, { passive: true });
  window.addEventListener('touchmove', requestHeroTick, { passive: true });

  window.addEventListener('resize', updateHeroParallax, { passive: true });
  updateHeroParallax();
})();

// 10. Phase 3: Scroll-Reveal Stagger for Craft & Project Cards
(function initRevealStagger() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const cards = document.querySelectorAll('.craft-card, .project-card, .featured-dark-card');
  cards.forEach((card, idx) => {
    card.classList.add('reveal-pending');
    card.style.setProperty('--reveal-delay', `${(idx % 4) * 55}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  cards.forEach((card) => observer.observe(card));
})();

// 11. Phase 4: Interactive Cobalt Footer Wordmark & Smooth Back-to-Top
(function initFooterWordmark() {
  const wordmark = document.getElementById('footer-wordmark');
  if (wordmark) {
    const text = wordmark.textContent.trim();
    const tilts = ['-7deg', '6deg', '-5deg', '8deg', '-6deg', '5deg'];
    wordmark.textContent = '';

    Array.from(text).forEach((ch, idx) => {
      if (ch === ' ') {
        const space = document.createElement('span');
        space.className = 'wm-space';
        space.setAttribute('aria-hidden', 'true');
        wordmark.appendChild(space);
        return;
      }
      const span = document.createElement('span');
      span.className = 'wm-char';
      span.textContent = ch;
      span.style.setProperty('--tilt', tilts[idx % tilts.length]);
      span.style.setProperty('--i', idx);
      span.addEventListener('click', () => {
        span.classList.add('is-bounced');
        setTimeout(() => span.classList.remove('is-bounced'), 320);
      });
      wordmark.appendChild(span);
    });
  }

  const backTopBtn = document.getElementById('back-top-btn');
  if (backTopBtn) {
    backTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
})();


// ==========================================================================
// 12. MOTION LAYER — doodles, stickers, word reveal, vault, tilt (deckerj-style)
// ==========================================================================

// 12a. Draw doodles / hand-written notes / section headings when they scroll into view
(function initInViewReveals() {
  const targets = document.querySelectorAll(
    'svg.doodle, .hand-note, .sec-head, .lab-head, .footer-wordmark, .wm-glasses'
  );
  if (!('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in', 'drawn'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        if (el.matches('svg.doodle')) el.classList.add('drawn');
        io.unobserve(el);
      });
    },
    { threshold: 0.35, rootMargin: '0px 0px -8% 0px' }
  );
  targets.forEach((t) => io.observe(t));
})();

// 12b. Pinned statement: words light up one by one as you scroll (pills pop in with a spring)
(function initWordReveal() {
  const aboutSection = document.getElementById('about');
  const blocks = Array.from(document.querySelectorAll('[data-reveal-words]'));
  if (!aboutSection || blocks.length === 0) return;

  const words = [];
  blocks.forEach((block) => {
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const w = document.createElement('span');
              w.className = 'w';
              w.textContent = part;
              words.push(w);
              frag.appendChild(w);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          child.classList.add('w', 'w-pill');
          words.push(child);
        }
      });
    };
    walk(block);
  });

  let lit = -1;
  function paint(count) {
    if (count === lit) return;
    lit = count;
    words.forEach((w, i) => w.classList.toggle('on', i < count));
  }

  if (prefersReducedMotion.matches) { paint(words.length); return; }

  let ticking = false;
  function update() {
    ticking = false;
    const rect = aboutSection.getBoundingClientRect();
    const scrollable = aboutSection.offsetHeight - window.innerHeight;
    if (scrollable <= 40) { paint(words.length); return; }
    // starts lighting up as the section reaches the top, finished at ~70% of the pinned scroll
    const raw = clamp01((-rect.top + window.innerHeight * 0.55) / (scrollable * 0.72 + window.innerHeight * 0.55));
    paint(Math.round(raw * words.length));
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req, { passive: true });
  update();
})();

// 12c. Draggable stickers with a little scroll parallax
(function initStickers() {
  const stickers = Array.from(document.querySelectorAll('.sticker[data-drag]'));
  if (stickers.length === 0) return;

  stickers.forEach((el) => {
    let sx = 0, sy = 0, bx = 0, by = 0, moved = false, down = false;
    el.addEventListener('pointerdown', (e) => {
      down = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      bx = parseFloat(el.style.getPropertyValue('--dx')) || 0;
      by = parseFloat(el.style.getPropertyValue('--dy')) || 0;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      el.classList.add('dragging');
      el.style.setProperty('--dx', `${bx + dx}px`);
      el.style.setProperty('--dy', `${by + dy}px`);
    });
    const end = (e) => {
      if (!down) return;
      down = false;
      el.classList.remove('dragging');
      try { el.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      if (!moved) {
        el.classList.remove('wiggle');
        void el.offsetWidth;
        el.classList.add('wiggle');
        const r = el.getBoundingClientRect();
        confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });

  if (prefersReducedMotion.matches) return;
  let ticking = false;
  function parallax() {
    ticking = false;
    const vh = window.innerHeight;
    stickers.forEach((el) => {
      const factor = parseFloat(el.dataset.par) || 0;
      const host = el.parentElement.getBoundingClientRect();
      const offset = (host.top + host.height / 2 - vh / 2) * factor;
      el.style.setProperty('--par', `${offset.toFixed(1)}px`);
    });
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req, { passive: true });
  parallax();
})();

// 12d. The vault: hackathons & competitions sit behind a (very guessable) password
(function initVault() {
  const vault = document.getElementById('vault');
  const form = document.getElementById('vault-form');
  const input = document.getElementById('vault-input');
  const hint = document.getElementById('vault-hint');
  const sub = document.getElementById('vault-sub');
  const reveal = document.getElementById('vault-reveal');
  const padlock = document.getElementById('padlock');
  if (!vault || !form || !input) return;

  const secrets = ['ahamviraj', 'ahamveeraj', 'veeraj', 'veeraj dayal', 'vishare', 'palmrig', 'open sesame'];
  if (reveal) { reveal.setAttribute('aria-hidden', 'true'); reveal.inert = true; }
  const hintOriginal = hint ? hint.innerHTML : '';

  function unlock() {
    vault.classList.add('is-open');
    if (reveal) { reveal.removeAttribute('aria-hidden'); reveal.inert = false; }
    const r = padlock.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top + r.height / 3, 40);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim().toLowerCase();
    if (secrets.includes(val)) {
      unlock();
    } else {
      form.classList.remove('shake');
      void form.offsetWidth;
      form.classList.add('shake');
      if (sub) sub.textContent = 'nope, try again.';
      if (hint) {
        hint.classList.add('bad');
        hint.innerHTML = 'wrong password. hint: it’s literally my GitHub handle.';
        setTimeout(() => {
          hint.classList.remove('bad');
          hint.innerHTML = hintOriginal;
          if (sub) sub.textContent = 'for now.';
        }, 2600);
      }
    }
  });

  // little peek: the shackle wiggles when you focus the field
  input.addEventListener('focus', () => {
    padlock.classList.remove('peek');
    void padlock.offsetWidth;
    padlock.classList.add('peek');
    setTimeout(() => padlock.classList.remove('peek'), 700);
  });
})();

// 12e. Soft 3D tilt on the craft cards
(function initTilt() {
  if (prefersReducedMotion.matches || !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.craft-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transitionDelay = '0ms';
      card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
})();

// 12f. Footer: glasses land on the first letter of the wordmark, letters spring up
(function initFooterGlasses() {
  const glasses = document.getElementById('wm-glasses');
  const wordmark = document.getElementById('footer-wordmark');
  if (!glasses || !wordmark) return;

  function place() {
    const first = wordmark.querySelector('.wm-char');
    if (!first) return;
    // offsetLeft/Top ignore the letters' in-flight translate animation (getBoundingClientRect would not)
    const host = glasses.parentElement;
    const rel = first.offsetParent === host ? 0 : 1;
    const left = first.offsetLeft + (rel ? wordmark.offsetLeft : 0);
    const top = first.offsetTop + (rel ? wordmark.offsetTop : 0);
    const fs = parseFloat(getComputedStyle(first).fontSize) || 120;
    const cw = first.offsetWidth;
    const w = Math.max(70, Math.min(cw * 1.5, 190));
    glasses.style.setProperty('--gw', `${w}px`);
    glasses.style.setProperty('--gx', `${left + cw * 0.12}px`);
    glasses.style.setProperty('--gy', `${top + fs * 0.2 - w * 0.38 + 8}px`);
  }
  place();
  window.addEventListener('resize', place, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();

// 12g. Fonts change link widths: re-seat the sliding nav pill once they're loaded
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => window.dispatchEvent(new Event('resize')));
}


/* ---------- 13. mobile menu ---------- */
(() => {
  const nav = document.getElementById('nav');
  const btn = document.getElementById('menu-btn');
  const panel = document.getElementById('primary-nav');
  if (!nav || !btn || !panel) return;
  const scrim = document.createElement('div');
  scrim.className = 'nav-scrim';
  document.body.appendChild(scrim);
  const mq = window.matchMedia('(max-width: 900px)');
  const set = (open) => {
    nav.classList.toggle('nav-open', open);
    document.body.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('nav-open')));
  scrim.addEventListener('click', () => set(false));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('nav-open')) { set(false); btn.focus(); } });
  mq.addEventListener('change', () => set(false));
  document.addEventListener('click', (e) => { if (nav.classList.contains('nav-open') && !nav.contains(e.target)) set(false); });
})();
