import { expertise, profile } from './corporate.mjs';
import { productPhoto, products } from './products.mjs';
import { escapeHTML } from './html.mjs';

const transparentPixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const canopyPhoto = `<source media="(max-width: 680px) and (prefers-reduced-motion: no-preference)" srcset="assets/hero-crop-canopy-mobile.webp">
          <source media="(prefers-reduced-motion: no-preference)" srcset="assets/hero-crop-canopy.webp">
          <img src="${transparentPixel}" alt="" width="1680" height="945" fetchpriority="low" decoding="async">`;

export const heroScene = `<div class="site-seed" aria-hidden="true"><span></span></div>
  <div class="hero-story-track" data-hero-story>
  <section class="hero immersive-hero">
    <picture class="hero-photo">
      <source media="(max-width: 680px)" srcset="assets/immersive-field-mobile.webp">
      <img src="assets/immersive-field.webp" alt="" width="1760" height="1060" fetchpriority="high">
    </picture>
    <div class="hero-vegetation" aria-hidden="true"></div>
    <div class="hero-story-scenes" aria-hidden="true">
      <div class="hero-soil-scene">
        <picture class="hero-story-picture">
          <source media="(max-width: 680px) and (prefers-reduced-motion: no-preference)" srcset="assets/hero-soil-mobile.webp">
          <source media="(prefers-reduced-motion: no-preference)" srcset="assets/hero-soil.webp">
          <img src="${transparentPixel}" alt="" width="1680" height="945" fetchpriority="low" decoding="async">
        </picture>
        <canvas class="hero-nutrients" hidden></canvas>
      </div>
      <div class="hero-canopy-scene">
        <picture class="hero-story-picture">${canopyPhoto}</picture>
        <picture class="hero-story-picture hero-canopy-breeze">${canopyPhoto}</picture>
      </div>
    </div>
    <div class="hero-shade"></div>
    <div class="hero-mist" aria-hidden="true"></div>
    <canvas class="hero-pollen" aria-hidden="true" hidden></canvas>
    <div class="wrap hero-inner">
      <p class="eyebrow hero-entrance">Agricultural biotechnology</p>
      <h1><span class="hero-mask"><span>Growing Nature.</span></span> <span class="hero-mask hero-accent"><span>Advancing Science.</span></span></h1>
      <p class="hero-intro hero-entrance">Science-led agricultural solutions designed to support plant nutrition, healthier crops and sustainable farming.</p>
      <div class="actions hero-ctas">
        <a class="button button-lime hero-entrance" href="crops.html">Explore Our Solutions</a>
        <a class="button button-outline hero-entrance" href="about.html">Discover SPS Biotek</a>
      </div>
      <div class="wrap hero-story-caption">
        <p class="hero-story-note">Illustrative plant nutrition</p>
        <div class="hero-story-signoff">
          <img src="assets/logo.webp" alt="SPS Biotek" width="45" height="45">
          <p>Supporting Every Stage of Crop Growth.</p>
        </div>
      </div>
    </div>
    <div class="wrap hero-bottom">
      <a class="scroll-link" href="#company"><span aria-hidden="true"></span>Explore the story</a>
      <button class="motion-toggle" type="button" aria-pressed="false" hidden>Pause motion</button>
    </div>
  </section>
  </div>`;

const pillars = [
  ['Micronutrient Solutions', 'india-crop-roots.webp', 'Close-up of exposed plant roots and soil photographed in India'],
  ['Plant Growth Regulators', 'india-table-grapes.webp', 'Green table grapes growing on a vine in India'],
  ['Agricultural Innovation', 'india-soil-lab.webp', 'A technician working with testing equipment at the IRTC laboratory in Kerala'],
];

export const natureScene = `<section class="section nature-scene" id="company" data-nature>
    <div class="wrap nature-split">
      <div class="nature-copy" data-reveal>
        <p class="eyebrow">Nature and science</p>
        <h2>Where Nature Meets Scientific Innovation.</h2>
        <p>${profile}</p>
        <a class="text-link" href="about.html">Meet SPS Biotek</a>
      </div>
      <figure class="nature-picture"><img src="assets/nashik-vineyard.webp" srcset="assets/nashik-vineyard-small.webp 680w, assets/nashik-vineyard.webp 1200w" sizes="(max-width: 680px) calc(100vw - 36px), 54vw" alt="Sunlight coming through grape leaves in a vineyard in Nashik, Maharashtra" width="1200" height="878" loading="lazy" decoding="async"></figure>
    </div>
    <div class="wrap pillar-scenes">${pillars.map(([title, image, alt], index) => `<article class="pillar-scene" data-reveal>
      <figure><img src="assets/${image}" alt="${alt}" width="720" height="436" loading="lazy" decoding="async"></figure>
      <div><h3>${title}</h3><p>${expertise[index][1]}</p><a class="text-link" href="${expertise[index][2]}">${expertise[index][3]}</a></div>
    </article>`).join('')}</div>
  </section>`;

const feature = products.find((product) => product.id === 'rehight');
const featureName = escapeHTML(feature.name);
const featureDetails = `products/${feature.id}.html`;
const featureEnquiry = `contact.html?product=${feature.id}#enquiry`;

export const productJourney = `<section class="section journey" id="rehight-story" aria-labelledby="journey-title" data-journey>
  <div class="wrap">
    <div class="journey-heading" data-reveal><p class="eyebrow">From formulation to field</p><h2 id="journey-title">The ${featureName} story.</h2></div>
    <div class="journey-layout">
      <figure class="journey-stage" aria-label="${featureName} product presentation" data-journey-stage>
        <div class="journey-greenhouse" aria-hidden="true"></div>
        <div class="journey-landscapes" aria-hidden="true">
          <img class="journey-vine" src="assets/nashik-vineyard-small.webp" alt="" width="680" height="497" loading="lazy" decoding="async">
          <img class="journey-grapes" src="assets/india-table-grapes.webp" alt="" width="720" height="436" loading="lazy" decoding="async">
          <picture class="journey-earth"><source media="(max-width: 680px)" srcset="assets/hero-soil-mobile.webp"><img src="assets/hero-soil.webp" alt="" width="1680" height="945" loading="lazy" decoding="async"></picture>
        </div>
        <div class="journey-circle" aria-hidden="true"></div>
        <div class="journey-specks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <img class="journey-pack" src="${productPhoto(feature)}" alt="Original ${featureName} product packaging" width="291" height="815" loading="lazy" decoding="async">
        ${products.slice(1, 4).map((item) => `<img class="journey-lineup-pack" data-lineup="${item.id}" src="${productPhoto(item)}" alt="" aria-hidden="true" loading="lazy" decoding="async">`).join('')}
        <canvas class="showcase-canvas journey-canvas" aria-hidden="true"></canvas>
        <figcaption class="journey-progress"><span></span><div>Scroll through the product story <small class="journey-illustration">Illustrative crop and root scenes</small></div></figcaption>
      </figure>
      <div class="journey-chapters">
        <article class="journey-chapter" data-journey-chapter>
          <p class="eyebrow">The product</p>
          <h3>${featureName}</h3>
          <p>${escapeHTML(feature.description)}</p>
          ${feature.sizes ? `<p>Available in ${escapeHTML(feature.sizes)}.</p>` : ''}
        </article>
        <article class="journey-chapter" data-journey-chapter>
          <p class="eyebrow">Formulation and benefits</p>
          <h3>Grape bunch development.</h3>
          <p>${escapeHTML(feature.composition || 'For formulation details, see the current product label.')}</p>
          ${feature.benefits?.length ? `<ul>${feature.benefits.map((benefit) => `<li>${escapeHTML(benefit)}</li>`).join('')}</ul>` : ''}
        </article>
        <article class="journey-chapter" data-journey-chapter>
          <p class="eyebrow">Crop application</p>
          <h3>${escapeHTML(feature.crops || 'Crop guidance')}</h3>
          ${feature.dosage ? `<p>${escapeHTML(feature.dosage)}</p>` : ''}
        </article>
        <article class="journey-chapter" data-journey-chapter>
          <p class="eyebrow">Product enquiry</p>
          <h3>Ask about <span class="pack-name">${featureName}.</span></h3>
          <p>Review the product information or ask SPS Biotek about availability and application for your crop.</p>
          <div class="actions">
            <a class="button button-stroke" href="${featureDetails}">View Details</a>
            <a class="button button-dark" href="${featureEnquiry}" data-enquire="${feature.id}">Enquire Now</a>
          </div>
        </article>
        <article class="journey-chapter" data-journey-chapter>
          <p class="eyebrow">Product range</p>
          <h3>Explore the SPS Biotek lineup.</h3>
          <p>${products.slice(0, 4).map((item) => escapeHTML(item.name)).join(' · ')}</p>
          <div class="actions"><a class="button button-dark" href="products.html">Explore all ${products.length} products</a></div>
        </article>
      </div>
    </div>
  </div>
</section>`;
