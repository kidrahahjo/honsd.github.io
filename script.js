/**
 * Sakshi & Hardik invitation
 * Small progressive enhancements only: the document remains complete without JS.
 */

const SELECTORS = {
  cover: '[data-cover]',
  openInvitation: '[data-open-invitation]',
  header: '[data-header]',
  menuToggle: '[data-menu-toggle]',
  nav: '[data-nav]',
  navLinks: '[data-nav-link]',
  scenes: '[data-scene]',
  reveals: '[data-reveal]',
  parallax: '[data-parallax]',
  events: '[data-event]',
};

const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createInvitationCover() {
  const cover = document.querySelector(SELECTORS.cover);
  const trigger = document.querySelector(SELECTORS.openInvitation);
  if (!cover || !trigger) return;

  document.body.classList.add('cover-open');

  const dismiss = () => {
    cover.classList.add('is-opening');
    window.setTimeout(() => {
      cover.classList.add('is-dismissed');
      cover.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('cover-open');
      document.querySelector('#main')?.focus({ preventScroll: true });
    }, motionAllowed ? 280 : 0);
  };

  trigger.addEventListener('click', dismiss);

  // Review mode bypasses the cover without changing the guest experience.
  if (new URLSearchParams(window.location.search).has('preview')) dismiss();
}

function createNavigation() {
  const header = document.querySelector(SELECTORS.header);
  const toggle = document.querySelector(SELECTORS.menuToggle);
  const nav = document.querySelector(SELECTORS.nav);
  if (!header || !toggle || !nav) return;

  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };

  toggle.addEventListener('click', () => {
    const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(willOpen));
    nav.classList.toggle('is-open', willOpen);
    document.body.classList.toggle('menu-open', willOpen);
  });

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

function createRevealObserver() {
  const elements = document.querySelectorAll(SELECTORS.reveals);
  if (!('IntersectionObserver' in window) || !motionAllowed) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

  elements.forEach((element) => observer.observe(element));
}

function createSceneObserver() {
  if (!('IntersectionObserver' in window)) return;
  const links = new Map(
    Array.from(document.querySelectorAll(SELECTORS.navLinks), (link) => [link.hash.slice(1), link])
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link, id) => {
        if (id === entry.target.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-42% 0px -42% 0px' });

  document.querySelectorAll(SELECTORS.scenes).forEach((scene) => observer.observe(scene));
}

function createEventObserver() {
  const events = document.querySelectorAll(SELECTORS.events);
  if (!('IntersectionObserver' in window)) {
    events.forEach((event) => event.classList.add('is-active'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-active', entry.isIntersecting));
  }, { rootMargin: '-36% 0px -36% 0px' });

  events.forEach((event) => observer.observe(event));
}

function createScrollEffects() {
  const header = document.querySelector(SELECTORS.header);
  const parallaxElements = document.querySelectorAll(SELECTORS.parallax);
  let ticking = false;

  const update = () => {
    const scrollTop = window.scrollY;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollRange > 0 ? scrollTop / scrollRange : 0;
    document.documentElement.style.setProperty('--reading-progress', progress.toFixed(4));
    header?.classList.toggle('is-scrolled', scrollTop > 40);

    if (motionAllowed) {
      parallaxElements.forEach((element) => {
        const speed = Number(element.dataset.parallax || 0);
        const rect = element.parentElement?.getBoundingClientRect();
        if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return;
        element.style.setProperty('--parallax-y', `${Math.round(-rect.top * speed)}px`);
      });
    }
    ticking = false;
  };

  const scheduleUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  update();
}



function init() {
  createInvitationCover();
  createNavigation();
  createRevealObserver();
  createSceneObserver();
  createEventObserver();
  createScrollEffects();
}

init();
