import { loadAnimationLibraries } from './site-animation.mjs';

const showroom = document.querySelector('#product-showcase');
const journey = document.querySelector('[data-journey]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)');
const phone = matchMedia('(max-width: 680px)');
const tablet = matchMedia('(max-width: 920px)');
const root = document.documentElement;
const motionAllowed = () => !reducedMotion.matches && !root.classList.contains('motion-off');

if (showroom && 'IntersectionObserver' in window) {
  const prepare = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting) || !motionAllowed()) return;
    prepare.disconnect();
    reducedMotion.removeEventListener('change', restartPreparation);
    document.querySelector('.motion-toggle')?.removeEventListener('click', restartPreparation);
    startShowcase().catch(() => {});
  }, { rootMargin: '620px 0px' });
  const restartPreparation = () => {
    for (const section of [journey, showroom].filter(Boolean)) {
      prepare.unobserve(section);
      prepare.observe(section);
    }
  };
  restartPreparation();
  reducedMotion.addEventListener('change', restartPreparation);
  document.querySelector('.motion-toggle')?.addEventListener('click', restartPreparation);
}

async function startShowcase() {
  const { gsap, ScrollTrigger } = await loadAnimationLibraries();
  function refreshTriggers() {
    // The hero can add its sticky scroll track after the homepage first renders.
    root.style.scrollBehavior = 'auto';
    ScrollTrigger.clearScrollMemory();
    ScrollTrigger.refresh();
    root.style.removeProperty('scroll-behavior');
  }
  let refreshFrame = 0;
  const refreshLayout = new ResizeObserver(() => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(refreshTriggers);
  });
  refreshLayout.observe(document.querySelector('#main'));

  const story = journey ? {
    id: 'journey-rehight', productId: 'rehight', stage: journey.querySelector('[data-journey-stage]'), visible: false,
  } : null;
  const storyProgress = { value: 0 };
  const lineupImages = story ? [...story.stage.querySelectorAll('[data-lineup]')] : [];

  const cards = [...showroom.querySelectorAll('[data-showcase-card]:not([data-catalogue-copy])')].map((card) => ({
    card,
    stage: card.querySelector('[data-showcase-stage]'),
    id: card.dataset.showcaseCard,
    entrance: { rise: 0, turn: 0, pitch: 0, light: 0, scale: 1, alpha: 1, scenery: 1, crop: 1, drift: 0, pollen: 0 },
    hover: { x: 0, y: 0, amount: 0 },
    visible: false,
  }));
  const pending = new Set();
  let frame = 0;
  let studio;
  let studioRequested = false;

  function queue(card) {
    if (!card.visible || document.hidden) return;
    pending.add(card);
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint() {
    frame = 0;
    for (const card of pending) {
      if (!card.visible) continue;
      if (!motionAllowed()) {
        card.stage.removeAttribute('data-webgl');
        card.stage.removeAttribute('style');
        continue;
      }
      const { entrance, hover, stage } = card;
      card.lift = entrance.rise - hover.amount * 7;
      card.pitch = entrance.pitch + hover.y * 7;
      card.turn = entrance.turn + hover.x * 13;
      card.scale = entrance.scale + hover.amount * .033;
      card.alpha = entrance.alpha;
      card.sweep = Math.max(entrance.light, .18 + hover.amount * .28 + hover.x * .12);
      const variables = {
        '--pack-y': `${card.lift}px`, '--pack-rx': `${card.pitch}deg`, '--pack-ry': `${card.turn}deg`,
        '--pack-scale': card.scale, '--pack-alpha': card.alpha,
        '--scenery': entrance.scenery, '--crop-in': entrance.crop,
        '--crop-scale': 1 + entrance.drift * .08 + hover.amount * .025,
        '--foliage-x': `${entrance.drift * 8 - hover.x * 8}px`, '--foliage-y': `${entrance.drift * -3 - hover.y * 5}px`,
        '--sprig-x': `${entrance.drift * 17 + hover.x * 6}px`, '--sprig-y': `${entrance.drift * 6 + hover.y * 5}px`,
        '--studio': .4 + entrance.light * .34 + hover.amount * .22,
        '--contact': .28 * entrance.alpha - hover.amount * .045, '--contact-scale': 1 - entrance.rise * .003,
        '--dust-alpha': entrance.pollen * .58 + hover.amount * .36,
        '--dust-x': `${entrance.drift * 5 + hover.x * 6}px`, '--dust-y': `${entrance.drift * 10 - hover.amount * 7}px`,
        '--dust-rotation': `${entrance.drift * 13 + hover.x * 4}deg`,
      };
      for (const [name, value] of Object.entries(variables)) stage.style.setProperty(name, value);
      if (studio && !phone.matches) studio.render(card);
    }
    pending.clear();
  }

  function prepareStudio() {
    if (studioRequested || phone.matches || navigator.connection?.saveData || !motionAllowed()) return;
    studioRequested = true;
    import('./showcase-bottles.mjs').then(({ createBottleStudio }) => {
      if (!motionAllowed() || phone.matches) {
        studioRequested = false;
        return;
      }
      studio = createBottleStudio(() => { studio = null; }, tablet.matches);
      paintStory();
      cards.forEach(queue);
    }).catch(() => { studio = null; });
  }

  function paintStory() {
    if (!story) return;
    const { stage, visible } = story;
    if (!visible || document.hidden) return;
    if (!motionAllowed()) {
      stage.removeAttribute('style');
      stage.removeAttribute('data-webgl');
      return;
    }
    const progress = storyProgress.value;
    const clamp = (value) => Math.max(0, Math.min(1, value));
    const blend = (from, to) => {
      const t = clamp((progress - from) / (to - from));
      return t * t * (3 - 2 * t);
    };
    const intro = 1 - (1 - clamp(progress / .18)) ** 3;
    const vines = blend(.15, .27) * (1 - blend(.39, .48));
    const roots = blend(.37, .49) * (1 - blend(.57, .68));
    const reveal = Math.sin(Math.PI * blend(.6, .78));
    const lineup = blend(.77, .99);
    const sweep = progress < .57 ? blend(.045, .23) : blend(.61, .8);
    const lift = (1 - intro) * Math.min(stage.clientHeight * .42, 190) - vines * 10 - reveal * 4 + lineup * 9;
    const scale = .72 + intro * .28 - roots * .31 - lineup * .2;
    const turn = -24 * (1 - intro) + vines * 14 - roots * 8 + reveal * 15;
    const roll = -4 * (1 - intro) + vines * 2 - roots;
    const alpha = (.16 + intro * .84) * (1 - roots * .24);
    const x = stage.clientWidth * (vines * .095 - roots * .155 - lineup * .095);
    const poses = lineupImages.map((reference, index) => {
      const enter = blend(.765 + index * .045, .895 + index * .049);
      const xPercent = [.31, -.32, .145][index];
      const from = index === 1 ? -.46 : .46;
      const pose = {
        id: `lineup-${reference.dataset.lineup}`, productId: reference.dataset.lineup, reference,
        x: stage.clientWidth * (xPercent * enter + from * (1 - enter)),
        lift: stage.clientHeight * ([.04,.078,.052][index] * enter + [.15,.24,-.18][index] * (1 - enter)),
        scale: [.63,.57,.75][index] * (.82 + .18 * enter), turn: [13,-16,9][index] * (.5 + .5 * enter),
        roll: (1 - enter) * (index === 1 ? -8 : 7), alpha: enter, sweep: enter * .82,
      };
      reference.style.setProperty('--lineup-x', `${pose.x}px`);
      reference.style.setProperty('--lineup-y', `${pose.lift}px`);
      reference.style.setProperty('--lineup-scale', pose.scale);
      reference.style.setProperty('--lineup-turn', `${pose.turn}deg`);
      reference.style.setProperty('--lineup-alpha', pose.alpha);
      return pose;
    });
    stage.dataset.journeyScene = progress < .18 ? 'studio' : progress < .42 ? 'vineyard' : progress < .64 ? 'soil' : progress < .78 ? 'reveal' : 'lineup';
    for (const [name, value] of Object.entries({
      '--pack-x': `${x}px`, '--pack-y': `${lift}px`, '--pack-scale': scale, '--pack-yaw': `${turn}deg`,
      '--pack-roll': `${roll}deg`, '--journey-pack-alpha': alpha,
      '--journey-vine': vines * .85, '--journey-grapes': vines * .86, '--journey-earth': roots,
      '--journey-camera-x': `${vines * 17 - roots * 21}px`, '--journey-camera-y': `${roots * -18}px`,
      '--journey-soil-edge': `${100 * (1 - roots)}%`, '--journey-scene-shade': roots * .5,
      '--specks-opacity': .24 + intro * .38 + roots * .21, '--specks-x': `${(progress * 65) % 65 - 25}px`, '--specks-y': `${Math.sin(progress * 11) * 13}px`,
      '--journey-ring': .85 + intro * .15 + reveal * .075 + lineup * .075, '--journey-ring-alpha': (.43 + intro * .39) * (1 - roots * .67),
      '--journey-glint': .48 * Math.sin(sweep * Math.PI), '--journey-light-x': `${22 + sweep * 58}%`,
      '--journey-progress': `${progress * 100}%`,
    })) stage.style.setProperty(name, value);
    if (studio && !phone.matches) {
      Object.assign(story, { x, lift, scale: scale * .87, turn, roll, pitch: 0, alpha, sweep });
      studio.render(story, poses.map((pose) => ({ ...pose, scale: pose.scale * .87 })));
    }
  }

  if (story) {
    const chapters = journey.querySelector('.journey-chapters');
    const layout = journey.querySelector('.journey-layout');
    gsap.to(storyProgress, {
      value: 1, ease: 'none', onUpdate: paintStory,
      scrollTrigger: {
        trigger: layout,
        start: () => documentTop(layout) - innerHeight * .88,
        end: () => documentTop(chapters) + chapters.offsetHeight - innerHeight * .82,
        scrub: .35,
      },
    });
    const storyVisibility = new IntersectionObserver(([entry]) => {
      story.visible = entry.isIntersecting;
      if (story.visible) {
        prepareStudio();
        paintStory();
      }
    });
    storyVisibility.observe(story.stage);
    for (const image of [story.stage.querySelector('.journey-pack'), ...lineupImages]) image.addEventListener('load', paintStory);
  }

  function playEntrance(card) {
    if (!motionAllowed() || card.timeline) return;
    const direction = card.id === 'setmore' ? -1 : 1;
    const mobile = phone.matches;
    const duration = mobile ? .7 : 1.12;
    const { entrance } = card;
    Object.assign(entrance, {
      rise: mobile ? 19 : 44, turn: -direction * (mobile ? 11 : 29), pitch: 5,
      light: 0, scale: .91, alpha: .18, scenery: .17, crop: 0, drift: 1, pollen: 0,
    });
    const timeline = gsap.timeline({ paused: !card.visible, onUpdate: () => queue(card) });
    card.timeline = timeline;
    timeline
      .to(entrance, { scenery: 1, duration: duration * .47, ease: 'power2.out' }, 0)
      .to(entrance, { rise: -3, pitch: -2, alpha: 1, scale: 1.025, duration: duration * .8, ease: 'power2.out' }, .05)
      .to(entrance, { turn: direction * (mobile ? 5 : 14), duration: duration * .64, ease: 'sine.inOut' }, .08)
      .to(entrance, { crop: 1, drift: 0, duration, ease: 'power2.out' }, duration * .29)
      .to(entrance, { light: 1, duration: duration * .69, ease: 'sine.inOut' }, duration * .31)
      .to(entrance, { pollen: mobile ? .45 : 1, duration: duration * .35, ease: 'sine.out' }, duration * .22)
      .to(entrance, { pollen: 0, duration: duration * .65, ease: 'sine.inOut' }, duration * .7)
      .to(entrance, { rise: 0, pitch: 0, turn: 0, scale: 1, duration: duration * .77, ease: 'power2.out' }, duration * .82);
    queue(card);
  }

  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const card = cards.find(({ stage }) => stage === entry.target);
      card.visible = entry.isIntersecting;
      if (card.visible) {
        prepareStudio();
        if (motionAllowed() && card.timeline?.progress() < 1) card.timeline.resume();
        if (motionAllowed() && !card.timeline && card.trigger.progress > 0) playEntrance(card);
        queue(card);
      } else {
        card.timeline?.pause();
        gsap.killTweensOf(card.hover);
        Object.assign(card.hover, { x: 0, y: 0, amount: 0 });
      }
    }
  }, { threshold: .01 });

  const resize = new ResizeObserver(() => { paintStory(); cards.forEach(queue); });
  if (story) resize.observe(story.stage);
  for (const card of cards) {
    card.trigger = ScrollTrigger.create({
      trigger: card.stage,
      start: 'top 91%',
      end: 'bottom top',
      onEnter: () => playEntrance(card),
      onEnterBack: () => playEntrance(card),
    });
    visibility.observe(card.stage);
    resize.observe(card.stage);
    card.stage.querySelector('.product-pack-float img').addEventListener('load', () => queue(card));

    const reset = () => gsap.to(card.hover, { x: 0, y: 0, amount: 0, duration: .48, ease: 'power2.out', overwrite: true, onUpdate: () => queue(card) });
    card.card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !desktopPointer.matches || !motionAllowed() || !card.visible) return;
      const rect = card.stage.getBoundingClientRect();
      const clamp = gsap.utils.clamp(-1, 1);
      gsap.to(card.hover, {
        x: clamp((event.clientX - rect.left) / rect.width * 2 - 1),
        y: clamp((event.clientY - rect.top) / rect.height * 2 - 1),
        amount: 1, duration: .38, ease: 'power2.out', overwrite: true, onUpdate: () => queue(card),
      });
    });
    card.card.addEventListener('pointerleave', reset);
  }

  const syncMotion = () => {
    if (motionAllowed()) prepareStudio();
    if (phone.matches || !motionAllowed()) story?.stage.removeAttribute('data-webgl');
    paintStory();
    for (const card of cards) {
      if (!motionAllowed()) {
        card.timeline?.progress(1).pause();
        gsap.killTweensOf(card.hover);
        Object.assign(card.hover, { x: 0, y: 0, amount: 0 });
        card.stage.removeAttribute('style');
        card.stage.removeAttribute('data-webgl');
      } else {
        if (phone.matches) card.stage.removeAttribute('data-webgl');
        if (card.visible && !card.timeline) playEntrance(card);
        queue(card);
      }
    }
  };

  let wasAllowed = motionAllowed();
  const pauseObserver = new MutationObserver(() => {
    const allowed = motionAllowed();
    if (allowed === wasAllowed) return;
    wasAllowed = allowed;
    syncMotion();
  });
  pauseObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
  reducedMotion.addEventListener('change', syncMotion);
  phone.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', () => {
    paintStory();
    for (const card of cards) {
      if (document.hidden) card.timeline?.pause();
      else if (card.visible && motionAllowed()) {
        if (card.timeline?.progress() < 1) card.timeline.resume();
        queue(card);
      }
    }
  });
  if (cards.some(({ visible }) => visible)) prepareStudio();
  refreshTriggers();
}

// A flow position remains stable even when refresh temporarily restores an older scroll offset.
function documentTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}
