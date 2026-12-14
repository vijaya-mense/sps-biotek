import { profile, pillars, leadership, spotlightCrops } from './corporate.mjs';
import { categories, crops, productPhoto, products } from './products.mjs';
import { heroScene, natureScene, productJourney } from './motion-scenes.mjs';
import { escapeHTML } from './html.mjs';

export const phone = '+91 99006 69929';
export const tel = 'tel:+919900669929';
export const email = 'spsbiotek@gmail.com';
export const whatsapp = 'https://wa.me/919900669929';
export const instagram = 'https://www.instagram.com/spsbiotek/';
export const facebook = 'https://www.facebook.com/pradeepms2797';

function banner({ tone, label, title, description, image, smallImage, photoAlt, target, action }) {
  return `<section class="page-cinema cinema-${tone}" data-page-cinema>
    <picture class="cinema-photo">${smallImage ? `<source media="(max-width: 680px)" srcset="assets/${smallImage}.webp">` : ''}<img src="assets/${image}.webp" alt="${photoAlt}" fetchpriority="high" decoding="async"></picture>
    <div class="cinema-leaves" aria-hidden="true"></div>
    <div class="wrap cinema-inner"><div class="cinema-copy">
      <p class="eyebrow" data-cinema-intro>${label}</p>
      <h1 data-cinema-intro>${title}</h1>
      <p class="banner-copy" data-cinema-intro>${description}</p>
      <a class="cinema-link" href="#${target}" data-cinema-intro><span aria-hidden="true">↓</span>${action}</a>
    </div></div>
  </section>`;
}

const vineyard = { image: 'nashik-vineyard', smallImage: 'nashik-vineyard-small', photoAlt: 'Sunlight through grape leaves in a Nashik vineyard, Maharashtra' };

function isoEmblem() {
  return '<div class="quality-emblem home-quality-emblem" data-fade-in><figure><img src="assets/iso9001.webp" alt="Original ISO 9001:2015 certified company badge" width="170" height="170" loading="lazy" decoding="async"><figcaption>ISO 9001:2015</figcaption></figure></div>';
}

function callout(prefix = '') {
  return `<section class="callout"><div class="wrap callout-inner"><div><p class="eyebrow">SPS Biotek enquiries</p><h2>Let’s Grow Better, Together.</h2></div><a class="button button-lime" href="${prefix}contact.html#enquiry">Enquire Now</a></div></section>`;
}

export function productImage(product, prefix = '', loading = 'lazy') {
  return `<img src="${productPhoto(product, prefix)}" alt="${escapeHTML(product.name)} original product packaging" loading="${loading}" decoding="async">`;
}

const showcaseCrops = {
  rehight: ['showcase-grapes', 'showcase-grapes'],
  setmore: ['showcase-flowering-vine', 'showcase-buds'],
  fruitora: ['showcase-berries', 'showcase-berries'],
};

function card(product, discoverable = false, showcase = false) {
  const searchable = [product.name, ...(product.aliases ?? [])].join(' ');
  const crop = showcase ? showcaseCrops[product.id] : null;
  return `<article class="product-card"${discoverable ? ` data-product data-name="${escapeHTML(searchable)}" data-category="${escapeHTML(product.category.toLowerCase())}" data-crops="${escapeHTML(product.cropKeys.join(' '))}"` : ''}${crop ? ` data-showcase-card="${product.id}"` : ''}>
    <div class="product-visual tone-${product.tone}"${crop ? ' data-showcase-stage' : ' data-tilt'}>${crop ? `<div class="showcase-plants" aria-hidden="true">
      <img class="showcase-atmosphere" src="assets/${crop[0]}.webp" alt="" loading="lazy" decoding="async">
      <img class="showcase-crop" src="assets/${crop[1]}.webp" alt="" loading="lazy" decoding="async">
      <i class="showcase-light"></i><i class="showcase-dust"></i>
    </div>` : ''}<div class="product-pack-float">${productImage(product)}</div>${crop ? '<canvas class="showcase-canvas" aria-hidden="true"></canvas>' : ''}</div>
    <div class="product-card-copy">
      <p class="card-type">${escapeHTML(product.category)}</p><h3>${escapeHTML(product.name)}</h3><p>${escapeHTML(product.tagline)}</p>
      <div class="card-actions">
        <a class="button button-stroke" href="products/${product.id}.html" aria-label="View Details for ${escapeHTML(product.name)}">View Details</a>
        <a class="button button-dark" href="contact.html?product=${product.id}#enquiry" data-enquire="${product.id}" aria-label="Enquire Now about ${escapeHTML(product.name)}">Enquire Now</a>
      </div>
    </div>
  </article>`;
}

function cropTiles() {
  return spotlightCrops.map(([id, name, alt]) => `<a class="crop-tile" href="crops.html?crop=${id}"><img src="assets/crop-${id}.webp" alt="${alt}" width="512" height="340" loading="lazy" decoding="async"><span>${name}</span></a>`).join('');
}

function cropExplorer() {
  const [defaultId, defaultName] = spotlightCrops[0];
  return `<section class="section wrap crop-select-section" aria-label="Choose a crop">
    <div class="crop-explorer" id="crop-explorer" data-crop-explorer>
      <figure class="crop-display">
        <img src="assets/india-table-grapes.webp" alt="Green grapes growing under a trellis in India" width="720" height="436" loading="lazy" decoding="async" data-crop-image>
        <figcaption><span class="eyebrow">Selected crop</span><strong data-crop-title>${defaultName}</strong></figcaption>
      </figure>
      <div class="crop-choices">
        <p class="eyebrow">Crop explorer</p><h2>What are you growing?</h2>
        <div class="crop-choice-links" aria-label="Featured crops">${spotlightCrops.map(([id, name, alt]) =>
          `<a href="products.html?crop=${id}" data-crop-choice="${id}" data-crop-image-src="assets/${id === 'grapes' ? 'india-table-grapes' : `crop-${id}`}.webp" data-crop-alt="${id === 'grapes' ? 'Green grapes growing under a trellis in India' : alt}"${id === defaultId ? ' aria-current="true"' : ''}>${name}</a>`).join('')}</div>
        <a class="text-link" href="#recommendations">See the recommendations</a>
      </div>
    </div>
  </section>`;
}

function valuesSection() {
  return `<section class="section values-section"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">Our core values</p><h2>Three commitments guide our work.</h2></div></div><div class="editorial-grid">${pillars.map(([name, title, description]) => `<article data-reveal><p class="eyebrow">${name}</p><h3>${title}</h3><p>${description}</p></article>`).join('')}</div></div></section>`;
}

function cropPicker() {
  return `<select name="crop" aria-labelledby="recommended-crop-label"><option value="">All crops</option>${crops.map(([id, name]) => `<option value="${id}">${escapeHTML(id === 'all-crops' ? 'Products listed for all crops' : name)}</option>`).join('')}</select>`;
}

function discovery(cropOnly = false) {
  const shown = cropOnly ? products.filter((product) => product.showInCropSolutions && product.cropKeys.length) : products;
  return `<section class="section wrap collection" ${cropOnly ? 'id="recommendations" data-default-crop="grapes"' : 'id="all-products"'} data-discovery aria-label="${cropOnly ? 'Products by crop' : 'Product catalogue'}">
    ${cropOnly ? '<div class="section-heading"><div><p class="eyebrow">Catalogue recommendations</p><h2 data-crop-results-title>Products by crop</h2><a class="text-link crop-enquiry" href="contact.html#enquiry">Ask about your crop</a></div></div>' : ''}
    <form class="catalog-controls" hidden data-filters>
      ${cropOnly ? '' : `<label>Product name<input name="search" type="search" placeholder="Search products"></label>
      <label><span id="product-category-label">Category</span><select name="category" aria-labelledby="product-category-label"><option value="">All categories</option>${categories.map((category) => `<option value="${escapeHTML(category.toLowerCase())}">${escapeHTML(category)}</option>`).join('')}</select></label>`}
      <label><span id="recommended-crop-label">Recommended crop</span>${cropPicker()}</label>
      <button class="button button-stroke" type="reset">Clear filters</button>
    </form>
    <div class="results-line"><p class="result-count" aria-live="polite">${shown.length} products</p></div>
    <div class="product-grid">${shown.map((product) => card(product, true)).join('')}</div>
    <div class="empty" hidden><h3>No matching products</h3><p>Try a different name or clear the filters.</p></div>
  </section>`;
}

function productSlider(items, variant = 'home') {
  const id = `showcase-products-${variant}`;
  const arrow = (direction, path) => `<button type="button" class="button button-stroke catalogue-arrow" data-shift="${direction}" aria-label="${direction === -1 ? 'Previous' : 'Next'} product" aria-controls="${id}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="${path}"/></svg></button>`;
  return `<div class="catalogue-slider" data-catalogue-slider>
    <div class="catalogue-viewport" id="${id}" role="group" aria-label="Scroll through ${items.length} products" tabindex="0"><div class="catalogue-track">${items.map((product) => card(product, false, true)).join('')}</div></div>
    <div class="catalogue-controls" hidden>${arrow(-1, 'm15 5-7 7 7 7')}<button type="button" class="button button-stroke catalogue-autoplay" data-autoplay aria-label="Pause automatic product scrolling" aria-controls="${id}">Pause</button>${arrow(1, 'm9 5 7 7-7 7')}</div>
    <p class="sr-only" role="status" data-slider-status></p>
  </div>`;
}

export const home = {
  title: 'SPS Biotek | Agricultural Biotechnology & Crop Nutrition',
  description: 'SPS Biotek manufactures plant micronutrients and plant growth regulators and develops agricultural solutions for crop nutrition, plant health and soil health.',
  active: 'Home',
  className: 'page-home',
  body: `${heroScene}
  ${natureScene}
  ${productJourney}
  <section class="section featured showroom" id="product-showcase" aria-labelledby="showcase-title"><div class="wrap">
    <div class="section-heading"><div><p class="eyebrow">Product showroom</p><h2 id="showcase-title">Solutions for Every Stage of Growth.</h2><p class="section-note">Explore agricultural solutions developed to support plant nutrition and crop performance.</p></div><a class="button button-stroke" href="products.html">View all ${products.length} products</a></div>
    ${productSlider(products)}
  </div></section>
  <section class="section wrap"><div class="section-heading"><div><p class="eyebrow">Agricultural solutions</p><h2>Start with what you grow.</h2></div><a class="text-link" href="crops.html">Explore crop solutions</a></div><div class="crop-grid">${cropTiles()}</div></section>
  <section class="section wrap split company-reasons"><div data-reveal><p class="eyebrow">Why SPS Biotek</p><h2>From formulation to field support.</h2></div>
    <dl class="reason-list" data-reveal><div><dt>More than a decade in agriculture</dt><dd>Experience manufacturing and marketing plant micronutrients and PGRs.</dd></div><div><dt>Formulations for nutrition and growth</dt><dd>Micronutrients and growth regulators developed for different crop needs and stages.</dd></div><div><dt>Grower-led field work</dt><dd>Farm visits and field demonstrations help the team understand growing conditions and share application guidance.</dd></div></dl>
  </section>
  ${valuesSection()}
  <section class="section wrap split quality-preview"><div data-reveal><p class="eyebrow">Quality and innovation</p><h2>Quality control starts with the formulation.</h2><p>The company catalogue lists ISO 9001:2015 certification and describes laboratory testing of micronutrient batches.</p><a class="text-link" href="quality.html">Explore Quality &amp; Innovation</a></div>${isoEmblem()}</section>
  ${callout()}`,
};

export const collection = {
  title: 'Product Catalogue | SPS Biotek',
  description: 'Search the SPS Biotek product catalogue by name, category or recommended crop. Explore pack sizes, ingredients, uses and application guidance.',
  active: 'Products',
  className: 'page-products',
  body: `${banner({ tone: 'products', label: 'Product catalogue', title: 'Solutions for Every Stage of Growth.', description: 'Explore agricultural solutions developed to support plant nutrition and crop performance.', image: 'india-table-grapes', photoAlt: 'Green table grapes growing on an overhead trellis in India', target: 'all-products', action: `Browse all ${products.length} products` })}
  <section class="section showroom" id="product-showcase" aria-labelledby="featured-products-title"><div class="wrap"><div class="section-heading"><h2 id="featured-products-title">Featured products</h2><a class="text-link" href="#all-products">Search the full range</a></div>${productSlider(products.slice(0, 9), 'featured')}</div></section>
  ${discovery()} ${callout()}`,
};

export const cropPage = {
  title: 'Crop Solutions | SPS Biotek',
  description: 'Find SPS Biotek products listed for grapes, sugarcane, pomegranate, vegetables, cotton and other crops.',
  active: 'Crop Solutions',
  className: 'page-crops',
  body: `${banner({ ...vineyard, tone: 'crops', label: 'Crop solutions', title: 'Find products by crop.', description: 'Explore catalogue-listed products for your crop and check the individual label directions.', target: 'crop-explorer', action: 'Explore crops' })}
  ${cropExplorer()}
  ${discovery(true)} ${callout()}`,
};

export const about = {
  title: 'About Us | SPS Biotek',
  description: 'Meet SPS Biotek, its leadership and its approach to plant micronutrients, growth regulators and grower support.',
  active: 'About',
  className: 'page-about',
  body: `${banner({ tone: 'about', label: 'About SPS Biotek', title: 'Scientific Solutions<br>Through Nature.', description: 'Agricultural biotechnology, crop nutrition and farmer-focused development.', image: 'photo-fieldwork', smallImage: 'photo-fieldwork-mobile', photoAlt: 'Tea workers harvesting in Munnar, Kerala', target: 'company-background', action: 'Meet SPS Biotek' })}
  <section class="section wrap split intro" id="company-background"><figure class="editorial-photo" data-reveal><img src="assets/nashik-vineyard.webp" alt="Leaves and grape bunches in a Nashik vineyard, Maharashtra" width="1200" height="878" loading="lazy" decoding="async"></figure><div class="editorial-copy" data-reveal><p class="eyebrow">Company background</p><h2>More than a decade in agricultural solutions.</h2><p>${profile}</p><p>Its manufacturing and field teams work across formulation development, laboratory quality control, grower visits and demonstrations.</p></div></section>
  <section class="section expertise"><div class="wrap"><p class="eyebrow">Company direction</p><h2>Mission and vision</h2><p class="section-note">Proposed wording based on the catalogue.</p><div class="editorial-grid two-columns">
    <article><h3>Mission</h3><p>Develop and manufacture crop nutrition and growth products that respond to growers’ needs and support responsible application.</p></article>
    <article><h3>Vision</h3><p>Advance agricultural biotechnology through research, field learning and a commitment to soil health and product quality.</p></article>
  </div></div></section>
  ${valuesSection()}
  <section class="section wrap leadership"><div class="section-heading"><div><p class="eyebrow">Leadership</p><h2>Meet the joint CEOs.</h2></div></div><div class="editorial-grid two-columns">${leadership.map(([name, role]) => `<article data-reveal><p class="eyebrow">Joint CEO</p><h3>${name}</h3><p>${role}</p></article>`).join('')}</div></section>
  <section class="section featured"><div class="wrap split"><figure class="editorial-photo"><img src="assets/india-soil-lab.webp" alt="A technician at the IRTC soil and water testing laboratory in Kerala" width="720" height="436" loading="lazy" decoding="async"></figure><div class="editorial-copy"><p class="eyebrow">Manufacturing and research</p><h2>Formulation quality and field insight.</h2><p>Explore how SPS Biotek approaches micronutrient manufacturing, PGR development, batch testing and grower support.</p><div class="inline-links"><a class="text-link" href="quality.html">Quality &amp; Innovation</a><a class="text-link" href="${instagram}" target="_blank" rel="noopener noreferrer">@spsbiotek</a></div></div></div></section>
  ${callout()}`,
};

export const quality = {
  title: 'Quality & Innovation | SPS Biotek',
  description: 'Explore SPS Biotek’s catalogue-listed ISO 9001:2015 certification, batch testing, micronutrient formulations, PGR development and practical field support.',
  active: 'Quality',
  className: 'page-quality',
  body: `${banner({ tone: 'quality', label: 'Quality &amp; Innovation', title: 'Quality, from formulation<br>to field.', description: 'Manufacturing controls, agricultural research and feedback from growers.', image: 'india-soil-lab', smallImage: 'india-soil-lab-mobile', photoAlt: 'Technician operating testing equipment at the IRTC laboratory in Kerala', target: 'quality-management', action: 'Explore quality management' })}
  <section class="section wrap split quality-preview" id="quality-management"><div class="editorial-copy" data-reveal><p class="eyebrow">Quality management</p><h2>ISO 9001:2015</h2><p>SPS Biotek’s company catalogue identifies it as an ISO 9001:2015 certified company. It describes laboratory testing of each micronutrient batch as part of its manufacturing quality control.</p></div>${isoEmblem()}</section>
  <section class="section expertise"><div class="wrap"><p class="eyebrow">Research and manufacturing</p><h2>Plant nutrition and growth.</h2><div class="editorial-grid two-columns"><article data-reveal><h3>Micronutrient formulations</h3><p>Formulation work includes chelated micronutrients and products for crop-specific nutrient needs. Laboratory checks support manufacturing consistency.</p></article><article data-reveal><h3>PGR development</h3><p>Product research addresses crop stages including vegetative growth, flowering and fruit set. Field demonstrations and grower feedback inform development.</p></article></div></div></section>
  <section class="section wrap split intro"><figure class="editorial-photo" data-reveal><img src="assets/india-table-grapes.webp" alt="Green grapes growing on a trellis in India" width="720" height="436" loading="lazy" decoding="async"></figure><div class="editorial-copy" data-reveal><p class="eyebrow">Sustainable agriculture and field support</p><h2>Application guidance starts with the crop.</h2><p>The catalogue sets out commitments to soil health and efficient use of land and water. SPS Biotek describes visits to orchards and vineyards, field trials and practical guidance on application.</p><a class="text-link" href="crops.html">Explore crop solutions</a></div></section>
  ${callout()}`,
};

function enquiryForm(quick = false) {
  const id = quick ? 'quick' : 'contact';
  const nameField = `<label>${quick ? 'Customer name' : 'Full Name'}<input name="name" autocomplete="name" maxlength="100" required></label>`;
  const productField = `<label><span id="${id}-product-label">${quick ? 'Product name' : 'Interested Product'}</span>
    <select name="product" aria-labelledby="${id}-product-label"${quick ? ' required' : ''}><option value="">Select a product</option>${products.map((product) => `<option value="${product.id}">${escapeHTML(product.name)}</option>`).join('')}</select></label>`;
  return `<form action="${whatsapp}" data-enquiry data-email-address="${email}" hidden>
    ${quick ? `${nameField}<input type="hidden" name="organisation" value=""><input type="hidden" name="type" value="Product enquiry">` :
      `<div class="form-pair">${nameField}<label><span>Company / Farm Name <small>(optional)</small></span><input name="organisation" autocomplete="organization" maxlength="120"></label></div>`}
    <div class="form-pair"><label>${quick ? 'Phone number' : 'Phone Number'}<input name="phone" type="tel" autocomplete="tel" maxlength="30"></label><label>${quick ? 'Email' : 'Email Address'}<input name="email" type="email" autocomplete="email" maxlength="160"></label></div>
    ${quick ? productField : `<div class="form-pair"><label><span id="enquiry-type-label">Enquiry type</span><select name="type" aria-labelledby="enquiry-type-label" required><option>General enquiry</option><option>Product enquiry</option><option>Distributor/dealer enquiry</option><option>Business enquiry</option></select></label>${productField}</div>`}
    <label>Message<textarea name="message" rows="${quick ? 3 : 4}" maxlength="1000" required></textarea></label>
    <p class="form-error" role="alert" hidden></p><button type="submit" class="button button-dark">${quick ? 'Prepare enquiry' : 'Send Enquiry'}</button>
    <div class="enquiry-result" hidden><p role="status" tabindex="-1">Your draft is ready. Review and send it in WhatsApp or your email app.</p><div class="actions"><a class="button button-dark" data-whatsapp target="_blank" rel="noopener noreferrer">Open WhatsApp</a><a class="button button-stroke" data-email>Open email</a></div></div>
  </form>`;
}

export const enquiryDialog = `<dialog class="enquiry-dialog" aria-labelledby="quick-enquiry-title" data-enquiry-dialog>
  <div class="enquiry">
    <div class="dialog-heading"><h2 id="quick-enquiry-title">Product enquiry</h2><button class="dialog-close" type="button" aria-label="Close enquiry" data-close-enquiry>×</button></div>
    <p>Enter a phone number or email for a reply. You can review your draft in WhatsApp or your email app before sending.</p>
    ${enquiryForm(true)}
  </div>
</dialog>`;

export const contact = {
  title: 'Contact & Enquiries | SPS Biotek',
  description: 'Contact SPS Biotek for product, distributor, dealer or business enquiries. Find customer care and company addresses.',
  active: 'Contact',
  className: 'page-contact',
  body: `${banner({ ...vineyard, tone: 'contact', label: 'Contact SPS Biotek', title: "Let's Grow Together.", description: 'Connect with SPS Biotek to explore agricultural solutions for your crops and cultivation needs.', target: 'enquiry', action: 'Get in touch' })}
  <section class="wrap section contact-grid"><div class="contact-info"><p class="eyebrow">Contact information</p><h2>Reach our team.</h2><dl class="contact-list">
    <div><dt>Customer care</dt><dd><a class="text-link" href="${tel}">${phone}</a></dd></div>
    <div><dt>Email</dt><dd><a class="text-link" href="mailto:${email}">${email}</a></dd></div>
    ${[
      ['Corporate office', 'Shree Bunglow, S. T. Colony, Vishrambag, Sangli, Maharashtra 416415'],
      ['Manufacturing unit', 'Survey No. 108/8, Mayur City, Jalgeri, Vijayapura, Karnataka 586104'],
    ].map(([office, address]) => `<div><dt>${office}</dt><dd>${address}<br><a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(address)}" target="_blank" rel="noopener noreferrer" aria-label="Find the ${office.toLowerCase()} on a map">Find on map</a></dd></div>`).join('')}
  </dl><a class="text-link" href="${instagram}" target="_blank" rel="noopener noreferrer">SPS Biotek on Instagram</a></div>
  <div class="enquiry contact-enquiry" id="enquiry"><h2>Get in Touch</h2><p>Enter a phone number or email for a reply. You’ll review and send your enquiry in WhatsApp or your email app.</p>
  ${enquiryForm()}
  <noscript><p><a class="text-link" href="${whatsapp}">Open WhatsApp</a> or <a class="text-link" href="mailto:${email}">send an email</a>.</p></noscript></div></section>`,
};

export function detail(product, index) {
  const facts = [['Recommended crops', product.crops], ['Pack sizes', product.sizes]].filter(([, value]) => value);
  const information = [
    ['Ingredients and composition', product.composition],
    ['Functions and benefits', product.benefits],
    ['Deficiency symptoms', product.symptoms],
    ['Application method', product.method],
    ['Recommended dosage', product.dosage],
    ['Formulation variants', product.variants],
  ].filter(([, value]) => Array.isArray(value) ? value.length : value);
  const previous = products[index - 1];
  const next = products[index + 1];
  const neighbour = (item, label) => item ? `<a href="${item.id}.html"><span>${label}</span><strong>${escapeHTML(item.name)}</strong></a>` : '<a href="../products.html"><span>Product range</span><strong>All products</strong></a>';
  return {
    title: `${product.name} | SPS Biotek`,
    description: product.description,
    productName: product.name,
    socialImage: product.photo,
    active: 'Products',
    prefix: '../',
    className: 'page-detail',
    body: `<section class="wrap product-detail"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><a href="../products.html">Products</a><span>/</span><span aria-current="page">${escapeHTML(product.name)}</span></nav>
    <div class="detail-grid"><div class="detail-visual product-visual tone-${product.tone}" data-tilt>${productImage(product, '../', 'eager')}</div>
    <div class="detail-copy"><p class="eyebrow">${escapeHTML(product.category)}</p><h1>${escapeHTML(product.name)}</h1><p class="detail-tagline">${escapeHTML(product.tagline)}</p><p>${escapeHTML(product.description)}</p>
    ${facts.length ? `<dl class="facts">${facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl>` : ''}
    <div class="actions"><a class="button button-dark" href="../contact.html?product=${product.id}#enquiry" data-enquire="${product.id}">Enquire Now</a></div>
    ${product.video ? `<p class="detail-video"><a class="text-link" href="${escapeHTML(product.video)}" target="_blank" rel="noopener noreferrer">Watch an SPS Biotek grower video (Kannada)</a></p>` : ''}
    ${product.poster ? `<p class="detail-video"><a class="text-link" href="../assets/${escapeHTML(product.poster[0])}" target="_blank" rel="noopener noreferrer">${escapeHTML(product.poster[1])}</a></p>` : ''}</div></div></section>
    <section class="section product-guidance"><div class="wrap guidance-grid"><div><p class="eyebrow">${escapeHTML(product.type)}</p><h2>Product information</h2>
    <div class="details-list">${information.map(([name, value], position) => `<details${position < 2 ? ' open' : ''}><summary>${name}</summary><div class="details-content">${Array.isArray(value) ? `<ul>${value.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>` : `<p>${escapeHTML(value)}</p>`}</div></details>`).join('')}</div></div>
    <aside class="application"><h3>Before application</h3><p>${escapeHTML(product.notes ?? 'Follow the current product label. Ask SPS Biotek about suitability, timing and dosage for your crop.')}</p><a class="text-link" href="../contact.html?product=${product.id}">Ask about application</a></aside></div></section>
    <nav class="wrap product-neighbors" aria-label="Adjacent products">${neighbour(previous, 'Previous product')}${neighbour(next, 'Next product')}</nav>`,
  };
}

export const notFound = {
  title: 'Page Not Found | SPS Biotek',
  description: 'Return to SPS Biotek or find a product in the catalogue.',
  body: `<section class="section wrap not-found"><p class="eyebrow">Page not found</p><h1>Let’s get you back.</h1><p>Try the homepage or look for a product in the catalogue.</p><div class="actions"><a class="button button-dark" href="/index.html">Back to home</a><a class="button button-stroke" href="/products.html">View products</a></div></section>`,
  prefix: '/',
  errorPage: true,
};
