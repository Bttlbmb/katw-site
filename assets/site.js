'use strict';

// WordPress short links on a static host. Only navigate to a generated local path.
const legacy = document.getElementById('wordpress-links');
const siteRoot = document.querySelector('.site-title a').pathname;
if (legacy && ['', 'index.html', 'index.php'].some(name => location.pathname === siteRoot + name)) {
  const params = new URLSearchParams(location.search);
  const id = params.get('p') || params.get('page_id');
  const paths = JSON.parse(legacy.textContent);
  if (Object.hasOwn(paths, id)) {
    location.replace(siteRoot + paths[id] + location.hash);
  } else if (params.get('s')) {
    location.replace(siteRoot + 'episode-archive/?s=' + encodeURIComponent(params.get('s')));
  }
}

// Folder URLs also work when opening a generated index.html directly from disk.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href$="/"],form[action$="/"]').forEach(el => {
    const attr = el.tagName === 'FORM' ? 'action' : 'href';
    const value = el.getAttribute(attr);
    if (value.startsWith('.')) el.setAttribute(attr, value + 'index.html');
  });
}

const menuButton = document.querySelector('.menu-button');
const mobileMenu = document.getElementById('mobile-menu');
const sidebarLinks = document.querySelector('.more');
const compactLayout = window.matchMedia('(max-width: 960px)');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  mobileMenu.hidden = !open;
}

// Keep the static links available at every width if JavaScript is disabled.
function updateNavigation() {
  setMenuOpen(false);
  menuButton.hidden = !compactLayout.matches;
  sidebarLinks.hidden = compactLayout.matches;
}

menuButton.addEventListener('click', () => setMenuOpen(mobileMenu.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) {
    setMenuOpen(false);
    menuButton.focus();
  }
});
function closeMenuOutside(event) {
  if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuButton.contains(event.target)) {
    setMenuOpen(false);
  }
}
document.addEventListener('focusin', closeMenuOutside);
document.addEventListener('click', closeMenuOutside);
compactLayout.addEventListener('change', updateNavigation);
updateNavigation();
