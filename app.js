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

const stagePills = document.querySelectorAll('.stage-pill');
stagePills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const key = pill.dataset.stage;
    const data = stageData[key];
    if (!data) return;

    stagePills.forEach((p) => {
      p.classList.remove('active');
      p.setAttribute('aria-selected', 'false');
    });
    pill.classList.add('active');
    pill.setAttribute('aria-selected', 'true');

    document.getElementById('lab-title').textContent = data.title;
    document.getElementById('lab-badge').textContent = data.badge;
    document.getElementById('lab-focus').textContent = data.focus;
    document.getElementById('lab-stack').textContent = data.stack;
    document.getElementById('lab-terminal').textContent = data.terminal;
    document.querySelector('#lab-note-1 p').textContent = data.n1;
    document.querySelector('#lab-note-2 p').textContent = data.n2;
  });
});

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

const knollCanvas = document.getElementById('knoll-canvas');
const autoLayoutBtn = document.getElementById('auto-layout-btn');
let currentMode = 'tools';

function renderKnoll(mode) {
  if (!knollCanvas) return;
  knollCanvas.innerHTML = '';
  const rotations = [-4, 3, -2, 4, -3, 2, -5, 3, -2, 4, -3, 2];
  knollItems[mode].forEach((label, idx) => {
    const el = document.createElement('div');
    el.className = 'knoll-item';
    el.style.setProperty('--r', `${rotations[idx % rotations.length]}deg`);
    el.innerHTML = `<span class="knoll-index">${String(idx + 1).padStart(2, '0')}</span>${label}`;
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
  });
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
