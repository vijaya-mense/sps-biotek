let animationLibraries;

export function loadAnimationLibraries() {
  animationLibraries ??= loadScript('./vendor/gsap-3.13.0.min.js')
    .then(() => loadScript('./vendor/scrolltrigger-3.13.0.min.js'))
    .then(() => {
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);
      return { gsap, ScrollTrigger };
    }).catch((error) => {
      animationLibraries = undefined;
      throw error;
    });
  return animationLibraries;
}

function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    script.src = new URL(path, import.meta.url).href;
    document.head.append(script);
  });
}
