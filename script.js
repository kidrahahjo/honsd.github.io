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
  storyJournal: '.journal-pages',
  storyActions: '[data-story-action]',
  storyMoments: '[data-story-play]',
};

const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createInvitationCover() {
  const cover = document.querySelector(SELECTORS.cover);
  const trigger = document.querySelector(SELECTORS.openInvitation);

  if (!cover || !trigger) return;

  let dismissed = false;

  document.body.classList.add('cover-open');

  const dismiss = () => {
    if (dismissed) return;

    dismissed = true;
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
  if (new URLSearchParams(window.location.search).has('preview')) {
    dismiss();
  }
}

function createNavigation() {
  const toggle = document.querySelector(SELECTORS.menuToggle);
  const nav = document.querySelector(SELECTORS.nav);

  if (!toggle || !nav) return;

  const label = toggle.querySelector('.sr-only');

  const setMenuState = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);

    if (label) {
      label.textContent = open ? 'Close menu' : 'Open menu';
    }
  };

  toggle.addEventListener('click', () => {
    const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
    setMenuState(willOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuState(false);
    }
  });
}

function createRevealObserver() {
  const elements = document.querySelectorAll(SELECTORS.reveals);

  if (!('IntersectionObserver' in window) || !motionAllowed) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -8% 0px',
    }
  );

  elements.forEach((element) => observer.observe(element));
}

function createSceneObserver() {
  if (!('IntersectionObserver' in window)) return;

  const links = new Map(
    Array.from(document.querySelectorAll(SELECTORS.navLinks), (link) => [
      link.hash.slice(1),
      link,
    ])
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        links.forEach((link, id) => {
          if (id === entry.target.id) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    {
      rootMargin: '-42% 0px -42% 0px',
    }
  );

  document.querySelectorAll(SELECTORS.scenes).forEach((scene) => {
    observer.observe(scene);
  });
}

function createEventObserver() {
  const events = document.querySelectorAll(SELECTORS.events);

  if (!('IntersectionObserver' in window)) {
    events.forEach((event) => event.classList.add('is-active'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-active', entry.isIntersecting);
      });
    },
    {
      rootMargin: '-36% 0px -36% 0px',
    }
  );

  events.forEach((event) => observer.observe(event));
}

function createStoryInteractions() {
  const actions = document.querySelectorAll(SELECTORS.storyActions);
  const moments = document.querySelectorAll(SELECTORS.storyMoments);

  if (!('IntersectionObserver' in window) || !motionAllowed) {
    moments.forEach((moment) => moment.classList.add('is-played'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-played');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.55, rootMargin: '0px 0px -8% 0px' }
    );

    moments.forEach((moment) => observer.observe(moment));
  }

  actions.forEach((button) => {
    button.addEventListener('click', () => {
      const moment = button.closest('[data-story-play]');
      if (!moment) return;

      // Removing the class first lets guests replay each small story moment.
      moment.classList.remove('is-played');
      void moment.offsetWidth;
      moment.classList.add('is-played');
    });
  });
}

function createScrollEffects() {
  const header = document.querySelector(SELECTORS.header);
  const parallaxElements = document.querySelectorAll(SELECTORS.parallax);
  const storyJournal = document.querySelector(SELECTORS.storyJournal);
  const eventPages = Array.from(document.querySelectorAll(SELECTORS.events));
  let ticking = false;

  const documentTop = (element) => {
    let top = 0;
    let current = element;

    while (current) {
      top += current.offsetTop;
      current = current.offsetParent;
    }

    return top;
  };

  const update = () => {
    const scrollTop = window.scrollY;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollRange > 0 ? scrollTop / scrollRange : 0;

    document.documentElement.style.setProperty(
      '--reading-progress',
      progress.toFixed(4)
    );

    header?.classList.toggle('is-scrolled', scrollTop > 40);

    if (storyJournal) {
      const storyRect = storyJournal.getBoundingClientRect();
      const storyProgress = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.58 - storyRect.top) / storyRect.height)
      );

      storyJournal.style.setProperty('--story-progress', storyProgress.toFixed(4));
    }

    if (motionAllowed && eventPages.length > 0) {
      eventPages.forEach((eventPage, index) => {
        const start = documentTop(eventPage) - window.innerHeight * 0.32;
        const nextPage = eventPages[index + 1];
        const end = nextPage
          ? documentTop(nextPage) - window.innerHeight * 0.38
          : start + window.innerHeight * 0.9;
        const eventProgress = Math.min(
          1,
          Math.max(0, (scrollTop - start) / Math.max(1, end - start))
        );
        const varmalaProgress = Math.min(1, eventProgress * 3);
        const sway = Math.sin(eventProgress * Math.PI * 4);

        eventPage.style.setProperty('--event-progress', eventProgress.toFixed(4));
        eventPage.style.setProperty('--sangeet-sway', `${(sway * 7).toFixed(2)}deg`);
        eventPage.style.setProperty('--sangeet-lift', `${(-Math.abs(sway) * 1.912).toFixed(3)}cqi`);
        eventPage.style.setProperty('--note-lift', `${(-eventProgress * 4.118).toFixed(3)}cqi`);
        eventPage.style.setProperty('--varmala-far-arm', `${(-5 + varmalaProgress * 5).toFixed(2)}deg`);
        eventPage.style.setProperty('--varmala-near-arm', `${(-7 + varmalaProgress * 7).toFixed(2)}deg`);
        eventPage.style.setProperty('--varmala-drop', `${(-26 + varmalaProgress * 26).toFixed(2)}px`);
        eventPage.style.setProperty('--phere-turn', `${(eventProgress * 240).toFixed(2)}deg`);
      });
    }

    if (motionAllowed && parallaxElements.length > 0) {
      parallaxElements.forEach((element) => {
        const speed = Number(element.dataset.parallax || 0);
        const rect = element.parentElement?.getBoundingClientRect();

        if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return;

        element.style.setProperty(
          '--parallax-y',
          `${Math.round(-rect.top * speed)}px`
        );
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
  createStoryInteractions();
  createScrollEffects();
}

init();
