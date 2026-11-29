/* Page and map transitions. Project playback has its own visibility lifecycle. */
(() => {
  'use strict';

  const library = window.Motion;
  if (!library) return;
  const { animate, inView } = library;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  const ease = [.23, 1, .32, 1];

  function reveal(element, { distance = 14, duration = .46, delay = 0, opacity = .45 } = {}) {
    if (preference.matches) return;
    const effect = animate(element, {
      transform: [`translateY(${distance}px)`, 'translateY(0px)'],
      opacity: [opacity, 1]
    }, {
      duration,
      delay,
      ease,
      onComplete: () => active.delete(effect)
    });
    active.add(effect);
  }

  const intro = document.querySelectorAll('.hero-about .section-kicker, .hero-about h1 span, .hero-lead, .hero-actions, .projects-intro > *');
  if (!location.hash) {
    intro.forEach((element, index) => reveal(element, { distance: 18, delay: index * .055 }));
  }

  const sections = [...document.querySelectorAll('.map-heading, .content-section > *, .project-heading, .project-media, .project-content, .projects-end > *')];
  if (sections.length && 'IntersectionObserver' in window && !preference.matches) {
    // Only elements that start below the fold are hidden ahead of time, so nothing visible flashes on load.
    const pending = sections.filter(element => element.getBoundingClientRect().top > innerHeight && !element.closest(':target'));
    pending.forEach(element => { element.style.opacity = '0'; element.style.transform = 'translateY(16px)'; });
    const groups = new Map();
    inView(pending, element => {
      // Elements that enter together (heading, media, copy) get a short 60ms stagger.
      const now = performance.now();
      const group = groups.get('last');
      const index = group && now - group.time < 120 ? group.index + 1 : 0;
      groups.set('last', { time: now, index });
      reveal(element, { distance: 16, opacity: 0, duration: .55, delay: Math.min(index, 3) * .06 });
    }, { amount: .15 });
  }

  document.addEventListener('portfolio:previews', event => {
    [...event.target.querySelectorAll('.preview-card')].forEach((card, index) => {
      reveal(card, { distance: 9, duration: .26, delay: index * .04, opacity: .55 });
    });
  });

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    for (const effect of active) effect.cancel();
    active.clear();
  });
})();
