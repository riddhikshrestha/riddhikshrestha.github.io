const button = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');

function setMenu(open) {
  menu.classList.toggle('open', open);
  button.setAttribute('aria-expanded', open);
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Footer "Last Updated" date: latest commit in the GitHub Pages repository
(function () {
  const el = document.getElementById('last-updated-date');
  if (!el) return;

  function formatDDMMYYYY(date) {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return d + '-' + m + '-' + date.getFullYear();
  }

  fetch('https://api.github.com/repos/riddhikshrestha/riddhikshrestha.github.io/commits?per_page=1')
    .then(res => {
      if (!res.ok) throw new Error('GitHub API returned status ' + res.status);
      return res.json();
    })
    .then(data => {
      const dateStr = data?.[0]?.commit?.committer?.date;
      if (!dateStr) throw new Error('Invalid commit date payload');
      el.textContent = formatDDMMYYYY(new Date(dateStr));
    })
    .catch(() => {
      // Fallback: the file's modified date as reported by the server
      const fallback = new Date(document.lastModified);
      if (!isNaN(fallback.getTime())) el.textContent = formatDDMMYYYY(fallback);
    });
})();

// Underline the menu item for the section being read
(function () {
  const links = [...document.querySelectorAll('#menu a')];

  function update() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = links[0];
    links.forEach(link => {
      const section = document.getElementById(link.getAttribute('href').slice(1));
      if (section.getBoundingClientRect().top <= 110) current = link;
    });
    if (atBottom) current = links[links.length - 1];
    // Keep a clicked item selected when its section can't scroll to the top
    const target = links.find(link => link.getAttribute('href').slice(1) === location.pathname.slice(1));
    if (atBottom && target) current = target;
    links.forEach(link => link.classList.toggle('active', link === current));
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('popstate', update);
  update();
})();

// Clean addresses: /about instead of /#about
(function () {
  const sections = [...document.querySelectorAll('main section[id]')].map(s => s.id);

  function show(id, behavior) {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: behavior });
  }

  function setAddress(method, id) {
    try { history[method](null, '', '/' + id); } catch (e) { /* opened as a local file */ }
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="/"], a[href^="#"]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = link.getAttribute('href').slice(1);
    if (!sections.includes(id)) return;
    e.preventDefault();
    setAddress('pushState', id);
    show(id);
    window.dispatchEvent(new Event('scroll'));
  });

  // Back and forward buttons
  window.addEventListener('popstate', () => show(location.pathname.slice(1) || 'about'));

  // Opening /about directly (via 404.html) or an old /#about link
  const id = new URLSearchParams(location.search).get('s') || location.hash.slice(1);
  if (sections.includes(id)) {
    setAddress('replaceState', id);
    show(id, 'instant');
    window.addEventListener('load', () => show(id, 'instant'));
  }
})();
