import { loadAnimationLibraries } from './site-animation.mjs';

const hero = document.querySelector('[data-page-cinema]');
const detail = document.querySelector('.product-detail');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let started = false;

async function start() {
  if (started || reduced.matches || (!hero && !detail)) return;
  started = true;
  try {
    const { gsap, ScrollTrigger } = await loadAnimationLibraries();
    if (reduced.matches) {
      started = false;
      return;
    }
    root.classList.add('cinema-motion');
    const responsive = gsap.matchMedia();
    responsive.add('(prefers-reduced-motion: no-preference)', () => {
      if (hero) animatePage(gsap, ScrollTrigger);
      else animateProduct(gsap);
    });
  } catch {
    // The complete page is visible if the animation libraries cannot load.
    root.classList.remove('cinema-motion');
    started = false;
  }
}

function animatePage(gsap, ScrollTrigger) {
  const ease = 'power3.out';
  const image = hero.querySelector('img');
  const compact = matchMedia('(max-width: 680px)').matches;
  if (hero.getBoundingClientRect().bottom > 0) {
    gsap.from(hero.querySelectorAll('[data-cinema-intro]'), {
      opacity: .42, y: compact ? 12 : 25, duration: .64, stagger: .075, ease, clearProps: 'opacity,transform',
    });
    gsap.fromTo(image, { scale: 1.092 }, { scale: 1.032, duration: 1.45, ease, overwrite: 'auto' });
  }
  gsap.to(image, { yPercent: compact ? 2.2 : 4.5, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .4 } });
  gsap.to(hero.querySelector('.cinema-leaves'), { xPercent: -3, yPercent: 4, opacity: .55, ease: 'none', scrollTrigger: { trigger: hero, start: 'top 15%', end: 'bottom top', scrub: .65 } });

  const sections = [...document.querySelectorAll('main > section:not(.page-cinema)')];
  for (const section of sections) {
    if (section.matches('.collection, .showroom')) {
      reveal(section.querySelector('.section-heading'), section);
      continue;
    }
    const targets = [...section.querySelectorAll(':is(h2, .editorial-grid article, .editorial-photo, .crop-display, .quality-emblem, .contact-enquiry)')]
      .filter((target) => !target.parentElement.closest('.editorial-grid article, .contact-enquiry'));
    reveal(targets, section);
  }

  function reveal(elements, trigger) {
    if (!elements || trigger.getBoundingClientRect().bottom < 0) return;
    gsap.from(elements, {
      opacity: .48, y: compact ? 9 : 14, duration: .75, stagger: .1, ease, clearProps: 'opacity,transform',
      scrollTrigger: { trigger, start: 'top 87%', once: true },
    });
  }

  if (!compact) {
    for (const figure of document.querySelectorAll('.editorial-photo, .crop-display')) {
      const photo = figure.querySelector('img');
      if (!photo) continue;
      gsap.fromTo(photo, { scale: 1.07, yPercent: 1.6 }, {
        scale: 1.025, yPercent: -1.6, ease: 'none',
        scrollTrigger: { trigger: figure, start: 'top bottom', end: 'bottom top', scrub: .55 },
      });
    }
  }
  ScrollTrigger.refresh();
}

function animateProduct(gsap) {
  if (detail.getBoundingClientRect().bottom <= 0) return;
  const content = detail.querySelector('.detail-copy');
  gsap.from(content.children, {
    opacity: .45, y: 12, duration: .64, stagger: .065, ease: 'power3.out', clearProps: 'opacity,transform',
  });
}

start();
reduced.addEventListener('change', start);
