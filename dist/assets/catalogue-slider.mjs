const slider = document.querySelector('[data-catalogue-slider]');
if (slider) setUpCatalogue(slider);

function setUpCatalogue(slider) {
  const viewport = slider.querySelector('.catalogue-viewport');
  const track = slider.querySelector('.catalogue-track');
  const controls = slider.querySelector('.catalogue-controls');
  const autoplayButton = slider.querySelector('[data-autoplay]');
  const status = slider.querySelector('[data-slider-status]');
  const cards = [...track.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const copies = 4;
  const speed = 20;
  let previousFrame = 0;
  let frame = 0;
  let lastWritten = 0;
  let sectionVisible = false;
  let hovered = false;
  let pausedByUser = false;
  let touching = false;
  let resumeAfter = 0;
  let resumeTimer;
  let position = 0;
  let step = 0;
  let origin = 0;
  let length = 0;
  let movement;

  function visualCopy(card) {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('data-catalogue-copy', '');
    copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; });
    copy.querySelectorAll('canvas').forEach((canvas) => canvas.remove());
    return copy;
  }

  const leading = cards.slice(-copies).map(visualCopy);
  const trailing = cards.slice(0, copies).map(visualCopy);
  track.prepend(...leading);
  track.append(...trailing);
  slider.setAttribute('data-loop-ready', '');
  controls.hidden = false;

  const mod = (number, divisor) => ((number % divisor) + divisor) % divisor;
  const motionAllowed = () => !reduced.matches && !root.classList.contains('motion-off');
  const autoplayAllowed = () => sectionVisible && !document.hidden && motionAllowed() && !pausedByUser && !hovered && !touching
    && !viewport.contains(document.activeElement) && !document.querySelector('.enquiry-dialog[open]');

  function setPosition(value) {
    // Keep the real sequence in the middle of identical leading and trailing cards.
    position = mod(value + step * 3, length) - step * 3;
    viewport.scrollLeft = origin + position;
    lastWritten = viewport.scrollLeft;
  }

  function measure() {
    const currentIndex = step ? position / step : 0;
    const first = cards[0].getBoundingClientRect();
    origin = first.left - viewport.getBoundingClientRect().left + viewport.scrollLeft;
    step = cards[1].getBoundingClientRect().left - first.left;
    length = trailing[0].getBoundingClientRect().left - first.left;
    if (step > 0 && length > 0) {
      movement = undefined;
      setPosition(currentIndex * step);
      schedule();
    }
  }

  function tick(time) {
    frame = 0;
    const elapsed = previousFrame ? Math.min(time - previousFrame, 40) : 0;
    previousFrame = time;
    if (movement) {
      const progress = Math.min(1, (time - movement.start) / 440);
      const eased = 1 - (1 - progress) ** 3;
      setPosition(movement.from + (movement.to - movement.from) * eased);
      if (progress === 1) movement = undefined;
    } else if (autoplayAllowed() && time >= resumeAfter) {
      setPosition(position + speed * elapsed / 1000);
    }
    schedule();
  }

  function schedule() {
    if (frame || !length || document.hidden) return;
    if (movement || (autoplayAllowed() && performance.now() >= resumeAfter)) {
      frame = requestAnimationFrame(tick);
    } else {
      previousFrame = 0;
    }
  }

  function idleFor(milliseconds) {
    resumeAfter = performance.now() + milliseconds;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(schedule, milliseconds + 20);
  }

  function moveTo(target) {
    if (!step) return;
    idleFor(2200);
    const index = mod(Math.round(target / step), cards.length);
    status.textContent = `${cards[index].querySelector('h3').textContent}, product ${index + 1} of ${cards.length}`;
    if (!motionAllowed()) {
      movement = undefined;
      setPosition(target);
      return;
    }
    movement = { from: position, to: target, start: performance.now() };
    schedule();
  }

  function advance(direction) {
    const current = movement ? movement.to / step : position / step;
    const next = direction > 0 ? Math.floor(current + .04) + 1 : Math.ceil(current - .04) - 1;
    const target = next * step;
    moveTo(target + Math.round((position - target) / length) * length);
  }

  function syncButton() {
    autoplayButton.hidden = !motionAllowed();
    autoplayButton.textContent = pausedByUser ? 'Play' : 'Pause';
    autoplayButton.setAttribute('aria-label', pausedByUser ? 'Start automatic product scrolling' : 'Pause automatic product scrolling');
    if (!motionAllowed() && movement) {
      setPosition(movement.to);
      movement = undefined;
    }
    schedule();
  }

  controls.addEventListener('click', (event) => {
    const arrow = event.target.closest('[data-shift]');
    if (arrow) advance(Number(arrow.dataset.shift));
    if (event.target === autoplayButton) {
      pausedByUser = !pausedByUser;
      if (!pausedByUser) resumeAfter = 0;
      syncButton();
    }
  });

  viewport.addEventListener('keydown', (event) => {
    if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const target = event.key === 'Home' ? 0 : length - step;
      setPosition(target);
      moveTo(target);
    }
  });

  viewport.addEventListener('focusin', (event) => {
    const index = cards.indexOf(event.target.closest('.product-card'));
    const actual = cards[index]?.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    if (actual && (actual.left < bounds.left || actual.right > bounds.right)) {
      movement = undefined;
      setPosition(index * step);
    }
  });
  viewport.addEventListener('focusout', () => requestAnimationFrame(schedule));
  viewport.addEventListener('pointerenter', () => { hovered = pointer.matches; });
  viewport.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  viewport.addEventListener('touchstart', () => { touching = true; movement = undefined; }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) {
    viewport.addEventListener(type, () => { touching = false; idleFor(1900); }, { passive: true });
  }
  viewport.addEventListener('scroll', () => {
    const actual = viewport.scrollLeft;
    if (!length || actual === lastWritten) return;
    movement = undefined;
    position = actual - origin;
    if (!touching && (position < -step * 3 - .5 || position >= length - step * 3)) setPosition(position);
    else lastWritten = actual;
    idleFor(1900);
  }, { passive: true });

  const visible = new IntersectionObserver(([entry]) => { sectionVisible = entry.isIntersecting; schedule(); });
  visible.observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  reduced.addEventListener('change', syncButton);
  let wasAllowed = motionAllowed();
  new MutationObserver(() => {
    if (wasAllowed === motionAllowed()) return;
    wasAllowed = motionAllowed();
    syncButton();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', schedule);
  document.querySelector('.enquiry-dialog')?.addEventListener('close', schedule);
  measure();
  syncButton();
}
