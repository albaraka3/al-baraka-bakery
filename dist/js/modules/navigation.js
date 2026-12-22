export function initNavigation() {
  const toggle = document.querySelector('#mobile-menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.hidden = expanded;
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
  }));

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu || menu.hidden) return;
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.focus();
  });
  document.addEventListener('click', event => {
    if (!menu || menu.hidden || (event.target instanceof Element && event.target.closest('.site-header'))) return;
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
  });

  const links = [...document.querySelectorAll('.desktop-nav .nav-link, .mobile-nav a')];
  const sections = ['home', 'story', 'catalog', 'visit'].map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => observer.observe(section));
  }
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('#product/')) return;
      if (document.body.classList.contains('product-page-active') && link.hasAttribute('data-home-link')) return;
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        history.pushState({ alBarakaAnchor: href }, '', href);
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });
}
