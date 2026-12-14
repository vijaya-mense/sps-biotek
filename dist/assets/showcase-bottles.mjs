import * as THREE from './vendor/three-r160.mjs';

// Half-widths measured down the original front photos, from cap to heel.
const profiles = {
  rehight: {
    cap: '#bd8e4d', shell: '#c7ced0', wrap: '#aca194', capDepth: .16,
    outline: [[0,.01],[.008,.36],[.022,.55],[.04,.61],[.07,.64],[.15,.64],[.164,.67],[.185,.76],[.235,.89],[.27,.95],[.32,.99],[.42,.99],[.82,.99],[.92,.98],[.946,.92],[.968,.79],[.987,.54],[1,0]],
    label: [.45, .93],
  },
  setmore: {
    cap: '#b16c43', shell: '#b0d4db', wrap: '#c2caa8', capDepth: .148,
    outline: [[0,.01],[.008,.46],[.027,.58],[.055,.61],[.085,.62],[.148,.64],[.16,.67],[.185,.76],[.235,.84],[.27,.9],[.35,.98],[.42,1],[.88,1],[.921,.99],[.954,.95],[.975,.88],[.992,.64],[1,0]],
    label: [.43, .9],
  },
  fruitora: {
    cap: '#ad6942', shell: '#b1d5dd', wrap: '#b0bba4', capDepth: .148,
    outline: [[0,.01],[.008,.46],[.027,.59],[.055,.61],[.085,.63],[.148,.65],[.16,.68],[.185,.75],[.235,.84],[.27,.9],[.35,.98],[.42,1],[.88,1],[.921,.99],[.954,.95],[.975,.88],[.992,.64],[1,0]],
    label: [.43, .91],
  },
  'vita-m-plus': {
    cap: '#bd9452', shell: '#cad0d6', wrap: '#bfab66', capDepth: .163,
    outline: [[0,0],[.009,.34],[.025,.52],[.05,.61],[.11,.64],[.165,.66],[.19,.75],[.23,.82],[.27,.89],[.3,.93],[.38,.97],[.48,.98],[.8,.99],[.9,.98],[.934,.95],[.96,.85],[.98,.64],[.993,.38],[1,0]],
    label: [.44, .92],
  },
};

function createBottle(image, profile, sizeLimit) {
  const source = document.createElement('canvas');
  const pixelHeight = Math.min(image.naturalHeight, sizeLimit);
  source.height = pixelHeight;
  source.width = Math.round(pixelHeight * image.naturalWidth / image.naturalHeight);
  source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);

  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  const halfWidth = image.naturalWidth / image.naturalHeight;
  const points = profile.outline.map(([top, width]) => new THREE.Vector2(halfWidth * width, 1 - top * 2)).reverse();
  const geometry = new THREE.LatheGeometry(points, 64);
  const material = new THREE.MeshStandardMaterial({ color: profile.shell, roughness: .38, metalness: .03 });
  const sweep = { value: 0 };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      packPhoto: { value: texture },
      packWidth: { value: halfWidth * 2 },
      capEdge: { value: profile.capDepth },
      capColor: { value: new THREE.Color(profile.cap) },
      wrapColor: { value: new THREE.Color(profile.wrap) },
      labelBands: { value: new THREE.Vector2(...profile.label) },
      studioSweep: sweep,
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 packPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\npackPosition = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 packPosition;
      uniform sampler2D packPhoto;
      uniform float packWidth, capEdge, studioSweep;
      uniform vec3 capColor, wrapColor;
      uniform vec2 labelBands;
    `).replace('#include <color_fragment>', `#include <color_fragment>
      float packHeight = (1.0 - packPosition.y) * .5;
      float capMask = 1.0 - smoothstep(capEdge - .005, capEdge + .008, packHeight);
      float inWrap = smoothstep(labelBands.x - .003, labelBands.x + .003, packHeight)
        * (1.0 - smoothstep(labelBands.y - .003, labelBands.y + .003, packHeight));
      float ribs = 0.92 + 0.08 * cos(48.0 * atan(packPosition.x, packPosition.z));
      diffuseColor.rgb = mix(mix(diffuseColor.rgb, wrapColor, inWrap), capColor * ribs, capMask);
    `).replace('#include <opaque_fragment>', `
      // A limited front projection keeps the photographed label intact. The sides
      // use plain materials because only front artwork is supplied.
      vec2 photoUV = vec2(packPosition.x / packWidth + .5, packPosition.y * .5 + .5);
      vec4 photographed = texture2D(packPhoto, photoUV);
      float facing = packPosition.z / max(length(packPosition.xz), .001);
      float artwork = photographed.a * smoothstep(.025, .30, facing);
      float glintCenter = mix(-.31, .33, studioSweep);
      float glintOffset = (packPosition.x - glintCenter) * 14.0;
      float glint = exp(-glintOffset * glintOffset) * sin(studioSweep * 3.14159);
      outgoingLight = mix(outgoingLight, photographed.rgb * .99 + vec3(.04,.035,.023) * glint, artwork);
      #include <opaque_fragment>
    `);
  };
  return { mesh: new THREE.Mesh(geometry, material), sweep };
}

export function createBottleStudio(onLost, compact) {
  const surface = document.createElement('canvas');
  const settings = { alpha: true, antialias: !compact, powerPreference: 'low-power' };
  const gl = surface.getContext('webgl2', settings) || surface.getContext('webgl', settings);
  if (!gl) return null;
  const renderer = new THREE.WebGLRenderer({ ...settings, canvas: surface, context: gl });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1.32, -1.32, .1, 12);
  camera.position.z = 5;
  const key = new THREE.DirectionalLight(0xffedce, 2.1);
  key.position.set(-2, 3, 4);
  const rim = new THREE.DirectionalLight(0xe2fff0, 1.4);
  rim.position.set(3, 0, -2);
  scene.add(key, rim, new THREE.HemisphereLight(0xfcfff9, 0x8b9876, 2));
  const bottles = new Map();
  surface.addEventListener('webglcontextlost', () => {
    for (const { canvas } of bottles.values()) canvas.parentElement.removeAttribute('data-webgl');
    onLost();
  });

  function render(state, lineup = []) {
    const reference = state.stage.querySelector('.product-pack-float img, .journey-pack');
    if (!reference.complete || !reference.naturalWidth) return false;
    const poses = [...lineup, { ...state, reference }];
    // The 3D shapes were measured from the original pack shots. Keep new photos intact in the CSS animation.
    if (poses.some((pose) => !pose.reference.src.endsWith(`/product-photos/${pose.productId ?? pose.id}.webp`))) return false;
    const canvas = state.stage.querySelector('.showcase-canvas');
    const context = canvas.getContext('2d');
    if (!context) return false;
    const { clientWidth: width, clientHeight: height } = state.stage;
    if (!width || !height) return false;
    const density = Math.min(devicePixelRatio, compact ? 1 : 1.5);
    const pixelsX = Math.round(width * density);
    const pixelsY = Math.round(height * density);
    if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
      canvas.width = pixelsX;
      canvas.height = pixelsY;
    }
    if (surface.width !== pixelsX || surface.height !== pixelsY) renderer.setSize(pixelsX, pixelsY, false);
    camera.left = -1.32 * width / height;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();

    context.clearRect(0, 0, pixelsX, pixelsY);
    for (const pose of poses) {
      if (!pose.alpha || !pose.reference.complete || !pose.reference.naturalWidth) continue;
      const brand = profiles[pose.productId ?? pose.id];
      if (!brand) continue;
      if (!bottles.has(pose.id)) bottles.set(pose.id, { ...createBottle(pose.reference, brand, compact ? 450 : 720), canvas });
      const { mesh, sweep } = bottles.get(pose.id);
      const units = 2.64 / height;
      mesh.position.set((pose.x ?? 0) * units, -pose.lift * units, 0);
      mesh.rotation.set(...[pose.pitch ?? 0, pose.turn, pose.roll ?? 0].map(THREE.MathUtils.degToRad));
      mesh.scale.setScalar(pose.scale);
      sweep.value = pose.sweep;
      key.position.x = -2 + 4 * pose.sweep;
      scene.add(mesh);
      renderer.render(scene, camera);
      scene.remove(mesh);
      context.globalAlpha = pose.alpha;
      context.drawImage(surface, 0, 0);
    }
    context.globalAlpha = 1;
    state.stage.setAttribute('data-webgl', '');
    return true;
  }

  return { render };
}
