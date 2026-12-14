import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products } from './products.mjs';
import { escapeHTML } from './html.mjs';
import { home, collection, about, cropPage, quality, contact, detail, notFound, enquiryDialog, phone, tel, email, whatsapp, instagram, facebook } from './pages.mjs';
import { readSiteOrigin, searchMetadata, sitemap, usePagesLinks } from './seo.mjs';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const siteOrigin = readSiteOrigin(process.env.SITE_URL);
const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const organisation = { name: 'SPS Biotek', email, telephone: tel.slice(4), sameAs: [instagram] };
const navigation = [
  ['Home', 'index.html'],
  ['About', 'about.html'],
  ['Products', 'products.html'],
  ['Crop Solutions', 'crops.html'],
  ['Quality', 'quality.html'],
  ['Contact', 'contact.html'],
];
const brand = (prefix) => `<a class="brand" href="${prefix}index.html" aria-label="SPS Biotek home">
  <img src="${prefix}assets/logo.webp" width="45" height="45" alt="">
  <span>SPS<span class="brand-accent"> BIOTEK</span></span>
</a>`;

const nav = (active, prefix, items = navigation) => items.map(([label, url]) =>
  `<a href="${prefix}${url}"${label === active ? ' aria-current="page"' : ''}>${escapeHTML(label)}</a>`).join('');

const contactIcon = (path) => `<svg class="footer-contact-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const phoneIcon = contactIcon('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 20 20 0 0 1-8.7-3.1 20 20 0 0 1-6-6A20 20 0 0 1 2 4.1 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.5 2.1L7.7 10a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5l3 .5a2 2 0 0 1 1.9 2.1Z"/>');
const emailIcon = contactIcon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
const social = (prefix, name, url) => `<a class="footer-social" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="SPS Biotek on ${name}"><img src="${prefix}assets/brand-${name.toLowerCase()}.svg" width="23" height="23" alt="" loading="lazy"></a>`;

function footer(prefix, active) {
  return `<footer class="footer"><div class="wrap">
    <div class="footer-identity">${brand(prefix)}<p>Scientific solutions through nature.</p></div>
    <div class="footer-grid">
      <div><h2>Contact</h2><a class="footer-contact" href="${tel}">${phoneIcon}<span>${phone}</span></a><a class="footer-contact" href="mailto:${email}">${emailIcon}<span>${email}</span></a></div>
      <div><h2>Follow us</h2><div class="footer-socials">${social(prefix, 'Instagram', instagram)}${social(prefix, 'Facebook', facebook)}</div></div>
      <div><h2>Quick links</h2><nav aria-label="Footer navigation">${nav(active, prefix, navigation.slice(1))}</nav></div>
    </div>
    <div class="footer-base"><span>© ${new Date().getFullYear()} SPS BIOTEK</span><span>Sangli, Maharashtra · Jalgeri, Karnataka</span></div>
  </div></footer>`;
}

function shell(route, page) {
  const { title, description, active, body, prefix = '', className = '', errorPage = false } = page;
  const isHome = className === 'page-home';
  const hasShowcase = isHome || className === 'page-products';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#10291F">
  <meta name="description" content="${escapeHTML(description)}">
  <meta property="og:title" content="${escapeHTML(title)}">
  <meta property="og:description" content="${escapeHTML(description)}">
  <title>${escapeHTML(title)}</title>
  ${searchMetadata({ siteOrigin, route, page, verification, organisation })}
  <link rel="preload" as="font" type="font/woff2" href="${prefix}assets/manrope.woff2" crossorigin>
  <link rel="icon" type="image/png" href="${prefix}assets/favicon.png">
  <link rel="stylesheet" href="${prefix}assets/styles.css">
  <link rel="stylesheet" href="${prefix}assets/experience.css">
  <link rel="stylesheet" href="${prefix}assets/site-upgrade.css">${isHome || className === 'page-products' || className === 'page-quality' ? `\n  <link rel="stylesheet" href="${prefix}assets/showcase.css">` : ''}${isHome ? `\n  <script src="${prefix}assets/hero-story.js" defer></script>` : ''}${hasShowcase ? `\n  <script src="${prefix}assets/showcase.mjs" type="module"></script>\n  <script src="${prefix}assets/catalogue-slider.mjs" type="module"></script>` : ''}${isHome || errorPage ? '' : `\n  <script src="${prefix}assets/page-motion.mjs" type="module"></script>`}
  <script src="${prefix}assets/motion.js" defer></script>
  <script src="${prefix}assets/site.js" defer></script>
</head>
<body class="${className}">
  <a class="skip" href="#main">Skip to content</a>
  <header class="masthead">
    <div class="wrap header-inner">
      ${brand(prefix)}
      <button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false"><span></span><span></span><span class="sr-only">Menu</span></button>
      <nav id="primary-nav" aria-label="Main navigation">${nav(active, prefix)}<a class="button button-lime mobile-enquire" href="${prefix}contact.html#enquiry">Enquire Now</a></nav>
      <a class="button button-lime header-contact" href="${prefix}contact.html#enquiry">Enquire Now</a>
    </div>
  </header>
  <main id="main">${body}</main>
  ${/page-home|page-products|page-detail|page-crops/.test(className) ? enquiryDialog : ''}
  <a class="floating-whatsapp" href="${whatsapp}" target="_blank" rel="noopener noreferrer" aria-label="Enquire on WhatsApp"><img src="${prefix}assets/brand-whatsapp.svg" width="26" height="26" alt=""><span>Chat with us</span></a>
  ${footer(prefix, active)}
</body>
</html>
`;
}

const routes = [
  ['index.html', home],
  ['products.html', collection],
  ['about.html', about],
  ['crops.html', cropPage],
  ['quality.html', quality],
  ['contact.html', contact],
  ['404.html', notFound],
  ...products.map((product, index) => [`products/${product.id}.html`, detail(product, index)]),
];

await mkdir(join(dist, 'products'), { recursive: true });
const sitemapFile = join(dist, 'sitemap.xml');
const sitemapLine = siteOrigin ? `\nSitemap: ${siteOrigin}/sitemap.xml\n` : '';
await Promise.all([
  ...routes.map(([route, page]) => {
    const output = shell(route, page).replace(/^[ \t]+$/gm, '');
    return writeFile(join(dist, route), siteOrigin ? usePagesLinks(output) : output);
  }),
  writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${sitemapLine}`),
  siteOrigin ? writeFile(sitemapFile, sitemap(siteOrigin, routes)) : rm(sitemapFile, { force: true }),
]);
