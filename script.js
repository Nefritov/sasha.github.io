'use strict';

// Minimal progressive enhancement: mobile disclosure menu + URL-synced active nav.
(function () {
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('islandLinks');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function closeMenu() {
    if (!links || !toggle) return;
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    links.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.island')) closeMenu();
    });
  }

  // Highlight the current section in the nav using IntersectionObserver.
  const navAnchors = Array.from(document.querySelectorAll('.island-links a[href^="#"]'));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = '#' + entry.target.id;
        navAnchors.forEach((a) => {
          const active = a.getAttribute('href') === id;
          a.style.color = active ? 'var(--text)' : '';
          a.style.background = active ? 'rgba(255,255,255,.06)' : '';
        });
      }
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  // Announce download CTA intent politely (no fake file, no broken link).
  const downloadLinks = document.querySelectorAll('a[href="#download"]');
  downloadLinks.forEach((a) => {
    a.addEventListener('click', () => {
      if (location.hash === '#download') showToast('Установщик: Fable Launcher Setup 1.0.0.exe');
    });
  });
})();
