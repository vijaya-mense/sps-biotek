function createHeroCropStory(hero, onChange) {
  const track = hero.closest('[data-hero-story]');
  const soilImage = hero.querySelector('.hero-soil-scene img');
  const canopyImage = hero.querySelector('.hero-canopy-scene img');
  const canvas = hero.querySelector('.hero-nutrients');
  const context = canvas.getContext('2d');
  const compact = matchMedia('(max-width: 680px)');
  const supportsSticky = CSS.supports('position', 'sticky');
  const scrollDistance = () => track.offsetHeight - hero.offsetHeight;
  let projection;
  let previousProgress;
  let previousStoryFrame;

  // Coordinates follow individual branches in the soil artwork.
  const routes = [
    [0.54, 0.43, 0.69, 0.39], [0.93, 0.43, 0.78, 0.39],
    [0.56, 0.58, 0.66, 0.52], [0.88, 0.63, 0.76, 0.54],
    [0.59, 0.76, 0.70, 0.62], [0.91, 0.72, 0.80, 0.59],
    [0.65, 0.87, 0.73, 0.69], [0.84, 0.86, 0.77, 0.67],
    [0.57, 0.32, 0.70, 0.30], [0.88, 0.26, 0.76, 0.32],
    [0.61, 0.67, 0.68, 0.55], [0.94, 0.58, 0.81, 0.48],
    [0.55, 0.86, 0.65, 0.66], [0.88, 0.91, 0.78, 0.77],
    [0.79, 0.91, 0.74, 0.73], [0.72, 0.89, 0.73, 0.62],
  ];
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const between = (value, start, end) => {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  };
  const resize = () => {
    projection = undefined;
    previousProgress = undefined;
    previousStoryFrame = undefined;
  };

  for (const image of [soilImage, canopyImage]) {
    image.addEventListener('load', () => {
      resize();
      onChange();
    });
    image.addEventListener('error', onChange);
  }

  hero.querySelector('.scroll-link').addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!track.hasAttribute('data-story-active') || previousStoryFrame >= 0.26) return;
    event.preventDefault();
    const start = window.scrollY + track.getBoundingClientRect().top;
    window.scrollTo({ top: start + scrollDistance() * 0.26, behavior: 'smooth' });
  });

  function prepareProjection() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const pixelRatio = Math.min(devicePixelRatio, compact.matches ? 1 : 1.25);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Match the photo's object-fit and object-position so targets stay on the roots.
    const fit = Math.max(width / soilImage.naturalWidth, height / soilImage.naturalHeight);
    const photoWidth = soilImage.naturalWidth * fit;
    const photoHeight = soilImage.naturalHeight * fit;
    const [focusX, focusY] = getComputedStyle(soilImage).objectPosition.split(' ').map(parseFloat);
    projection = {
      width, height, photoWidth, photoHeight,
      left: (width - photoWidth) * focusX / 100,
      top: (height - photoHeight) * focusY / 100,
    };
  }

  function paintNutrients(progress, show) {
    if (!context) return;
    canvas.hidden = !show;
    if (!show || progress === previousProgress) return;
    if (!projection) prepareProjection();
    if (!projection) return;
    previousProgress = progress;
    const { width, height, photoWidth, photoHeight, left, top } = projection;
    context.clearRect(0, 0, width, height);
    const count = compact.matches ? 8 : routes.length;
    for (let index = 0; index < count; index++) {
      const [fromX, fromY, toX, toY] = routes[index];
      const delay = (index % 6) * 0.042;
      const t = clamp((progress - delay) / 0.76);
      const arc = Math.sin(Math.PI * t);
      if (arc < 0.015) continue;
      const x = left + photoWidth * (fromX + (toX - fromX) * t);
      const y = top + photoHeight * (fromY + (toY - fromY) * t + arc * (index % 2 ? 0.026 : -0.028));
      context.globalAlpha = 0.70 * Math.min(1, arc * 1.9);
      context.fillStyle = index % 3 ? '#b6d47d' : '#d7b576';
      context.beginPath();
      context.arc(x, y, (1.1 + (index % 4) * 0.28) * (0.75 + 0.25 * arc), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function update(enabled) {
    const ready = soilImage.naturalWidth > 1 && canopyImage.naturalWidth > 1;
    const assetFailed = [soilImage, canopyImage].some((image) => image.complete && !image.naturalWidth);
    const bounds = track.getBoundingClientRect();
    const alreadyActive = track.hasAttribute('data-story-active');
    const active = Boolean(enabled && supportsSticky && ready && (alreadyActive || bounds.bottom > 0));
    track.toggleAttribute('data-story-active', active);
    track.toggleAttribute('data-story-static', !enabled || !supportsSticky || assetFailed);

    if (!active) {
      if (alreadyActive && hero.getBoundingClientRect().top < 0 && bounds.top < 0 && bounds.bottom > 0) {
        window.scrollTo({ top: window.scrollY + bounds.top, behavior: 'instant' });
      }
      paintNutrients(0, false);
      previousStoryFrame = undefined;
      hero.dataset.storyPhase = 'field';
      return 0;
    }

    const progress = clamp(-bounds.top / Math.max(scrollDistance(), 1));
    if (progress === previousStoryFrame) return progress;
    previousStoryFrame = progress;
    const descent = between(progress, 0.04, 0.34);
    const ascent = between(progress, 0.62, 0.88);
    const underground = descent * (1 - ascent);
    const reveal = between(progress, 0.86, 0.96);
    hero.style.setProperty('--field-zoom', 1 + descent * 0.14);
    hero.style.setProperty('--soil-opacity', underground);
    hero.style.setProperty('--soil-edge', `${(1 - descent) * 100}%`);
    hero.style.setProperty('--soil-shift', `${(1 - descent) * 72 + ascent * 48}px`);
    hero.style.setProperty('--soil-zoom', 1 + between(progress, 0.30, 0.64) * 0.08);
    hero.style.setProperty('--canopy-opacity', ascent);
    hero.style.setProperty('--canopy-edge', `${ascent * 103}%`);
    hero.style.setProperty('--canopy-shift', `${-36 * (1 - ascent)}px`);
    hero.style.setProperty('--nutrition-note', between(progress, 0.30, 0.41) * (1 - between(progress, 0.59, 0.68)));
    hero.style.setProperty('--story-signoff', reveal);

    const phase = progress < 0.12 ? 'field' : progress < 0.34 ? 'descent' :
      progress < 0.62 ? 'roots' : progress < 0.87 ? 'ascent' : 'canopy';
    hero.dataset.storyPhase = phase;
    const nutrients = clamp((progress - 0.32) / 0.32);
    paintNutrients(nutrients, progress > 0.32 && progress < 0.66);
    return progress;
  }

  return { update, resize };
}
