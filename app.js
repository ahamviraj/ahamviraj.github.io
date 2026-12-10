// 1. Copy email pill in floating nav
const copyBtn = document.getElementById('copy-email-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'ahamviraj@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = 'Copied \u2713';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 1800);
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
  },
  vibecode: {
    title: "Let's See \u00b7 UnsaidTalks Hackathon",
    badge: '02 \u00b7 vibe-code',
    focus: 'AI-powered career guidance web app',
    stack: 'TypeScript \u00b7 Next.js \u00b7 Supabase',
    terminal: `$ npm run dev\n> Next.js 16 + Tailwind v4 ready\n> Connected @google/genai + Supabase auth\n> Rapidly iterating UI flows...`,
    n1: 'Shipped full-stack MVP under hackathon clock.',
    n2: 'Clean TypeScript schemas with Zod validation.',
  },
  device: {
    title: 'Whats Vi App \u00b7 Jetpack Compose',
    badge: '03 \u00b7 device test',
    focus: 'Native Compose shell over WhatsApp Web',
    stack: 'Kotlin \u00b7 Compose \u00b7 WebView',
    terminal: `$ ./gradlew :app:installDebug\n> Installing multi-module APK (app/core/design/engine)\n> Attached hidden WebView session\n> Reading Store state on device.`,
    n1: 'Tested directly on real Android hardware via ADB.',
    n2: 'Separated engine & design into clean Gradle modules.',
  },
  ship: {
    title: "Vi's Quick Ball \u00b7 Open Source Release",
    badge: '04 \u00b7 shipped \u2713',
    focus: 'Ad-free assistive floating ball for Android',
    stack: 'Kotlin \u00b7 Overlays \u00b7 GPL-3.0',
    terminal: `$ git push origin main\n> LICENSE: GPL-3.0-only\n> Fastlane & F-Droid metadata ready\n> Repo live on github.com/ahamviraj/visquickball`,
    n1: 'Zero ads, zero trackers, clean overlay permissions.',
    n2: 'Documented for open-source contributors.',
  },
};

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

  document.getElementById('lab-title').textContent = data.title;
  document.getElementById('lab-badge').textContent = data.badge;
  document.getElementById('lab-focus').textContent = data.focus;
  document.getElementById('lab-stack').textContent = data.stack;
  document.getElementById('lab-terminal').textContent = data.terminal;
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
const autoLayoutBtn = document.getElementById('auto-layout-btn');
const cleanupBtn = document.getElementById('cleanup-btn');
let currentMode = 'tools';

function updateCleanupVisibility() {
  if (!cleanupBtn || !knollCanvas) return;
  const hasToasts = knollCanvas.querySelectorAll('.knoll-toast:not(.sweeping)').length > 0;
  cleanupBtn.classList.toggle('hidden', !hasToasts);
}

function sweepKnollToasts() {
  if (!knollCanvas) return;
  const toasts = knollCanvas.querySelectorAll('.knoll-toast');
  toasts.forEach((toast, idx) => {
    setTimeout(() => {
      toast.classList.add('sweeping');
      setTimeout(() => toast.remove(), 360);
    }, idx * 45);
  });
  if (cleanupBtn) cleanupBtn.classList.add('hidden');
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

  const existing = knollCanvas.querySelectorAll('.knoll-toast:not(.sweeping)');
  if (existing.length > 8) {
    existing[0].remove();
  }
  updateCleanupVisibility();
}

function renderKnoll(mode) {
  if (!knollCanvas) return;
  knollCanvas.innerHTML = '';
  updateCleanupVisibility();
  const rotations = [-4, 3, -2, 4, -3, 2, -5, 3, -2, 4, -3, 2];
  knollItems[mode].forEach((label, idx) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'knoll-item';
    el.style.setProperty('--r', `${rotations[idx % rotations.length]}deg`);
    el.innerHTML = `<span class="knoll-index">${String(idx + 1).padStart(2, '0')}</span>${label}`;
    el.addEventListener('click', () => spawnKnollToast(el, label));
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
    renderKnoll(currentMode);
  });
});

if (autoLayoutBtn) {
  autoLayoutBtn.addEventListener('click', () => {
    const isAligned = knollCanvas.classList.toggle('aligned');
    autoLayoutBtn.classList.toggle('active', isAligned);
    sweepKnollToasts();
  });
}

if (cleanupBtn) {
  cleanupBtn.addEventListener('click', sweepKnollToasts);
}

renderKnoll(currentMode);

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

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isMatch);
    });
  }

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

  function updateHeroParallax() {
    ticking = false;
    syncEdgeNav();
    if (!portraitStage || !heroTrack) return;

    if (reducedMotion.matches) {
      portraitStage.style.setProperty('--glasses-p', '0');
      portraitStage.style.setProperty('--quote-out', '0');
      portraitStage.style.setProperty('--face-p', '0');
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
