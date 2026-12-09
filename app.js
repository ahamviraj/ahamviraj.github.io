// Project category filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || '').split(' ');
      if (filter === 'all' || categories.includes(filter)) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Live GitHub profile & recent repos pulse (with graceful fallback)
async function loadGitHubPulse() {
  const reposEl = document.getElementById('gh-repos');
  const followersEl = document.getElementById('gh-followers');
  const recentEl = document.getElementById('gh-recent');

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/ahamviraj'),
      fetch('https://api.github.com/users/ahamviraj/repos?sort=pushed&per_page=4'),
    ]);

    if (!userRes.ok || !reposRes.ok) throw new Error('GitHub API rate limit');

    const user = await userRes.json();
    const repos = await reposRes.json();

    if (typeof user.public_repos === 'number') {
      reposEl.textContent = user.public_repos;
    }
    if (typeof user.followers === 'number') {
      followersEl.textContent = user.followers;
    }

    if (Array.isArray(repos) && repos.length > 0) {
      recentEl.innerHTML = '';
      repos.slice(0, 4).forEach((repo) => {
        const a = document.createElement('a');
        a.className = 'recent-chip';
        a.href = repo.html_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const lang = repo.language ? ` (${repo.language})` : '';
        a.textContent = `${repo.name}${lang}`;
        recentEl.appendChild(a);
      });
    }
  } catch {
    if (followersEl.textContent === '—') followersEl.textContent = 'Active';
    recentEl.innerHTML = `
      <a class="recent-chip" href="https://github.com/ahamviraj/ViShare_Quick" target="_blank" rel="noopener noreferrer">ViShare_Quick (Python)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/PalmRig" target="_blank" rel="noopener noreferrer">PalmRig (Python)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/lets-see" target="_blank" rel="noopener noreferrer">lets-see (TypeScript)</a>
      <a class="recent-chip" href="https://github.com/ahamviraj/whats-vi-app" target="_blank" rel="noopener noreferrer">whats-vi-app (Kotlin)</a>
    `;
  }
}

loadGitHubPulse();
