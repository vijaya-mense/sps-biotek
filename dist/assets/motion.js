(() => {
  const ease = 'cubic-bezier(0.22, 0.8, 0.24, 1)';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const hero = document.querySelector('.immersive-hero');
  const nature = document.querySelector('[data-nature]');
  const cinemaPage = document.querySelector('[data-page-cinema]');
  const toggle = document.querySelector('.motion-toggle');
  const navigation = document.querySelector('#primary-nav');
  const currentLink = navigation.querySelector('[aria-current="page"]');
  const sceneCanvas = hero?.querySelector('.hero-pollen');
  const context = sceneCanvas?.getContext('2d');
  const cropStory = hero && typeof createHeroCropStory === 'function' ? createHeroCropStory(hero, queueScroll) : null;
  let paused = false;
  let pointer = { x: 0, y: 0 };
  let scrollFrame = 0;
  let pollenFrame = 0;
  let lastPollenPaint = 0;
  let pollenSize = { width: 0, height: 0 };
  let navTarget = currentLink;
  const canMove = () => !paused && !reducedMotion.matches;
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function positionIndicator(link = currentLink) {
    navTarget = link;
    const left = link ? link.offsetLeft : 0;
    const width = link ? link.offsetWidth : 0;
    navigation.style.setProperty('--nav-x', `${left}px`);
    navigation.style.setProperty('--nav-width', `${width}px`);
  }

  navigation.querySelectorAll('a:not(.mobile-enquire)').forEach((link) => {
    link.addEventListener('pointerenter', () => positionIndicator(link));
    link.addEventListener('focus', () => positionIndicator(link));
  });
  navigation.addEventListener('pointerleave', () => positionIndicator());
  navigation.addEventListener('focusout', (event) => {
    if (!navigation.contains(event.relatedTarget)) positionIndicator();
  });
  document.fonts?.ready.then(() => positionIndicator(navTarget));
  positionIndicator();

  if (hero) {
    let introSeen = false;
    try {
      introSeen = sessionStorage.getItem('sps-motion-intro') === 'yes';
      sessionStorage.setItem('sps-motion-intro', 'yes');
    } catch {
      // The hero still works when storage is unavailable.
    }
    if (!introSeen && canMove()) root.classList.add('intro-play');
    document.querySelector('.site-seed')?.addEventListener('animationend', (event) => {
      if (event.target.classList.contains('site-seed')) root.classList.remove('intro-play');
    });
    toggle.hidden = reducedMotion.matches;
    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? 'Play motion' : 'Pause motion';
      updateMotion();
    });
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !finePointer.matches || !canMove()) return;
      const rect = hero.getBoundingClientRect();
      pointer = {
        x: clamp((event.clientX - rect.left) / rect.width) - 0.5,
        y: clamp((event.clientY - rect.top) / rect.height) - 0.5,
      };
      queueScroll();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      pointer = { x: 0, y: 0 };
      queueScroll();
    });
  }

  const pollen = context ? Array.from({ length: 31 }, () => ({
    x: Math.random(), y: Math.random(), radius: 0.55 + Math.random() * 1.35,
    phase: Math.random() * Math.PI * 2, speed: 0.0035 + Math.random() * 0.006,
  })) : [];

  function sizePollen() {
    if (!context || sceneCanvas.hidden) return;
    const rect = sceneCanvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 1.25);
    sceneCanvas.width = Math.round(rect.width * scale);
    sceneCanvas.height = Math.round(rect.height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    pollenSize = { width: rect.width, height: rect.height };
  }

  function drawPollen(time) {
    pollenFrame = 0;
    if (!canMove() || sceneCanvas.hidden || document.hidden) return;
    pollenFrame = requestAnimationFrame(drawPollen);
    if (time - lastPollenPaint < 32) return;
    lastPollenPaint = time;
    const { width, height } = pollenSize;
    const seconds = time / 1000;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#f0e2b2';
    for (const grain of pollen) {
      const driftX = (grain.x + seconds * grain.speed) % 1;
      const x = driftX * width + pointer.x * 32 + Math.sin(seconds * 0.6 + grain.phase) * 13;
      const y = grain.y * height + pointer.y * 22 + Math.cos(seconds * 0.55 + grain.phase) * 20;
      context.globalAlpha = 0.2 + (1 + Math.sin(seconds * 1.2 + grain.phase)) * 0.15;
      context.beginPath();
      context.arc(x, y, grain.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function updatePollen(visible) {
    if (!context) return;
    const enabled = visible && finePointer.matches && canMove() && !document.hidden;
    if (enabled && sceneCanvas.hidden) {
      sceneCanvas.hidden = false;
      sizePollen();
    }
    if (!enabled) {
      sceneCanvas.hidden = true;
      cancelAnimationFrame(pollenFrame);
      pollenFrame = 0;
    } else if (!pollenFrame) {
      pollenFrame = requestAnimationFrame(drawPollen);
    }
  }

  function updateScroll() {
    scrollFrame = 0;
    root.classList.toggle('header-scrolled', window.scrollY > 24);
    if (hero) {
      const storyProgress = cropStory?.update(canMove()) ?? 0;
      const rect = hero.getBoundingClientRect();
      const scroll = canMove() ? clamp(-rect.top / rect.height) : 0;
      hero.style.setProperty('--hero-depth', `${scroll * 29}px`);
      hero.style.setProperty('--hero-look-x', `${canMove() ? pointer.x * -25 : 0}px`);
      hero.style.setProperty('--hero-look-y', `${canMove() ? pointer.y * -16 : 0}px`);
      updatePollen(rect.bottom > 0 && storyProgress < 0.13);
    }
    if (nature) {
      const rect = nature.getBoundingClientRect();
      const enters = canMove() ? clamp((innerHeight - rect.top) / (innerHeight * 0.78)) : 1;
      nature.style.setProperty('--nature-scale', 1.085 - enters * .055);
      nature.style.setProperty('--nature-lift', `${(1 - enters) * 9}px`);
      nature.style.setProperty('--nature-tint', .055 * (1 - enters));
    }
  }

  function queueScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  function updateMotion() {
    root.classList.toggle('motion-off', !canMove());
    if (toggle) toggle.hidden = reducedMotion.matches;
    queueScroll();
  }

  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', () => {
    positionIndicator(navTarget);
    sizePollen();
    cropStory?.resize();
    queueScroll();
  });
  document.addEventListener('visibilitychange', queueScroll);
  reducedMotion.addEventListener('change', updateMotion);
  finePointer.addEventListener('change', updateMotion);
  updateMotion();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      let cardDelay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!canMove() || (cinemaPage && !target.classList.contains('product-card'))) continue;
        const isCard = target.classList.contains('product-card');
        target.animate(
          target.hasAttribute('data-fade-in') ? [{ opacity: .25 }, { opacity: 1 }] :
            [{ opacity: 0.55, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
          { duration: 370, easing: ease, delay: isCard ? Math.min(cardDelay++ * 45, 135) : 0 },
        );
      }
    }, { threshold: 0.16 });
    document.querySelectorAll('[data-reveal], [data-fade-in], .product-card:not(.catalogue-track .product-card), .journey-chapter').forEach((element) => observer.observe(element));

  }

  document.querySelectorAll('[data-tilt]').forEach((element) => {
    const reset = () => {
      element.style.removeProperty('--tilt-x');
      element.style.removeProperty('--tilt-y');
    };
    element.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !finePointer.matches || !canMove()) return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      element.style.setProperty('--tilt-x', `${-y * 17}deg`);
      element.style.setProperty('--tilt-y', `${x * 21}deg`);
    }, { passive: true });
    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointercancel', reset);
    reducedMotion.addEventListener('change', reset);
  });
})();
