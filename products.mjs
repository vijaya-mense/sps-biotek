import { existsSync, readdirSync, readFileSync } from 'node:fs';

const source = new URL('./content/products/', import.meta.url);
const photoPrefix = '/assets/product-photos/';
const originalOrder = [
  'rehight', 'setmore', 'fruitora', 'vita-m-plus', 'we-sugar', 'algimax-cu', 'domnilexin', 'black-gel', 'natarajan',
  'hi-max-grade-i-500-g', 'ca-max', 'mega-max', 'boro-max', 'mango-max', 'zen-max', 'cop-max', 'ferro-max',
  'hi-max-grade-i-liquid', 'hi-max-grade-i-5-l', 'hi-grape', 'hi-sugar', 'jd-plus', 'hi-veg', 'vita-m',
  'stockton', 'black-gold', 'vardaan-gold', 'spread', 'sarvottam-sw',
];
const tones = ['gold', 'green', 'blue', 'rose', 'peach', 'stone', 'lavender'];

export const categories = ['Micronutrients', 'Crop-specific & plant growth', 'Other agricultural products'];

const cropNames = {
  'all-crops': 'All crops (as directed)',
  grapes: 'Grapes', sugarcane: 'Sugarcane', pomegranate: 'Pomegranate', fruits: 'Fruits',
  vegetables: 'Vegetables', cotton: 'Cotton', arecanut: 'Arecanut', banana: 'Banana',
  'bell-pepper': 'Bell pepper', cabbage: 'Cabbage', cardamom: 'Cardamom', cauliflower: 'Cauliflower',
  chickpea: 'Chickpea', chilli: 'Chilli', citrus: 'Citrus', coconut: 'Coconut', coffee: 'Coffee',
  flowers: 'Flowers', groundnut: 'Groundnut', maize: 'Maize', mango: 'Mango', oilseeds: 'Oilseeds',
  onion: 'Onion', paddy: 'Paddy', papaya: 'Papaya', 'pigeon-pea': 'Pigeon pea', potato: 'Potato',
  pulses: 'Pulses', soybean: 'Soybean', spices: 'Spices', tea: 'Tea', tomato: 'Tomato',
};

function loadProduct(filename) {
  const id = filename.slice(0, -5);
  const fail = (message) => { throw new Error(`content/products/${filename}: ${message}`); };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) fail('Use a lowercase, hyphenated product filename.');

  let record;
  try {
    record = JSON.parse(readFileSync(new URL(filename, source), 'utf8'));
  } catch (error) {
    fail(error.message);
  }
  if (!record || Array.isArray(record) || typeof record !== 'object') fail('Expected one product object.');
  for (const field of ['name', 'type', 'tagline', 'description']) {
    if (typeof record[field] !== 'string' || !record[field].trim()) fail(`Enter a value for ${field}.`);
  }
  if (!categories.includes(record.category)) fail('Choose a product category.');

  const tone = record.tone || 'green';
  if (!tones.includes(tone)) fail('Choose a card colour from the list.');
  const cropKeys = record.cropKeys ?? [];
  if (!Array.isArray(cropKeys) || !cropKeys.every((crop) => Object.hasOwn(cropNames, crop))) fail('Choose crops from the list.');
  for (const field of ['benefits', 'aliases', 'variants']) {
    if (record[field] == null) continue;
    if (!Array.isArray(record[field]) || !record[field].every((value) => typeof value === 'string')) fail(`Expected a list of text values for ${field}.`);
  }

  const photo = record.photo;
  if (typeof photo !== 'string' || !photo.startsWith(photoPrefix) ||
      !/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(photo.slice(photoPrefix.length))) {
    fail('Choose a JPG, PNG, or WebP image from Product photos.');
  }
  if (!existsSync(new URL(`./dist${photo}`, import.meta.url))) fail(`Product photo is missing: ${photo}`);

  return { ...record, id, tone, cropKeys, showInCropSolutions: record.showInCropSolutions ?? true };
}

const productsById = new Map(readdirSync(source, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
  .map(({ name }) => loadProduct(name))
  .map((product) => [product.id, product]));

// Keep the original catalogue and featured order. Append new products alphabetically.
export const products = [
  ...originalOrder.map((id) => {
    const product = productsById.get(id);
    if (!product) throw new Error(`Missing existing product: content/products/${id}.json`);
    productsById.delete(id);
    return product;
  }),
  ...[...productsById.values()].sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en')),
];

export function productPhoto(product, prefix = '') {
  return `${prefix}${product.photo.slice(1)}`;
}

const listedCrops = new Set(products.flatMap((product) => product.cropKeys));
export const crops = Object.entries(cropNames).filter(([id]) => listedCrops.has(id));
