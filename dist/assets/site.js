document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');

menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!isOpen));
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const canAnimate = () => !document.documentElement.classList.contains('motion-off');

const chat = document.querySelector('.floating-whatsapp');
const contactForm = document.querySelector('.contact-enquiry');
if (chat && contactForm && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    chat.classList.toggle('chat-clearance', entry.isIntersecting);
  }, { threshold: 0, rootMargin: '-55% 0px -4% 0px' }).observe(contactForm);
}

const discovery = document.querySelector('[data-discovery]');
if (discovery) {
  const form = discovery.querySelector('[data-filters]');
  const search = form.elements.namedItem('search');
  const category = form.elements.namedItem('category');
  const crop = form.elements.namedItem('crop');
  const cards = [...discovery.querySelectorAll('[data-product]')];
  const cropChoices = [...document.querySelectorAll('[data-crop-choice]')];
  const count = discovery.querySelector('.result-count');
  const empty = discovery.querySelector('.empty');
  const grid = discovery.querySelector('.product-grid');
  const params = new URLSearchParams(location.search);
  const preset = params.get('category');
  const displayImage = document.querySelector('[data-crop-image]');
  const cropTitle = document.querySelector('[data-crop-title]');
  const resultsTitle = discovery.querySelector('[data-crop-results-title]');
  let imageUpdate = 0;
  let lastCrop;
  let resultAnimation;
  const setKnownValue = (select, value) => {
    if (select && [...select.options].some((option) => option.value === value)) select.value = value;
  };

  setKnownValue(category, preset);
  setKnownValue(crop, params.get('crop') || discovery.dataset.defaultCrop || (preset === 'grape cultivation' ? 'grapes' : ''));
  if (search) search.value = params.get('search') || '';

  async function updateCropImage(currentCrop) {
    if (!displayImage || currentCrop === lastCrop) return;
    lastCrop = currentCrop;
    const revision = ++imageUpdate;
    const selected = cropChoices.find((choice) => choice.dataset.cropChoice === currentCrop);
    const name = crop.selectedOptions[0].textContent;
    cropTitle.textContent = name;
    resultsTitle.textContent = currentCrop ? `Products for ${name.toLowerCase()}` : 'Products by crop';
    if (!selected) {
      displayImage.hidden = true;
      return;
    }
    const source = selected.dataset.cropImageSrc;
    if (displayImage.getAttribute('src') !== source) {
      const nextImage = new Image();
      nextImage.src = source;
      try {
        await nextImage.decode();
      } catch {
        if (revision === imageUpdate) displayImage.hidden = true;
        return;
      }
      if (revision !== imageUpdate) return;
      displayImage.src = source;
      displayImage.alt = selected.dataset.cropAlt;
      if (canAnimate()) {
        displayImage.animate([{ opacity: 0.35, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], {
          duration: 350, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)',
        });
      }
    }
    displayImage.hidden = false;
  }

  function updateCatalog(animate = false) {
    const query = (search?.value ?? '').trim().toLowerCase();
    const currentCategory = category?.value ?? '';
    const currentCrop = crop.value;
    let visible = 0;
    for (const card of cards) {
      const nameMatches = !query || card.dataset.name.toLowerCase().includes(query);
      const categoryMatches = !currentCategory || card.dataset.category === currentCategory;
      const cropMatches = !currentCrop || card.dataset.crops.split(' ').includes(currentCrop);
      card.hidden = !(nameMatches && categoryMatches && cropMatches);
      if (!card.hidden) visible++;
    }
    for (const choice of cropChoices) {
      if (choice.dataset.cropChoice === currentCrop) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
    }
    count.textContent = `${visible} ${visible === 1 ? 'product' : 'products'}`;
    empty.hidden = visible > 0;
    updateCropImage(currentCrop);
    if (animate && visible && canAnimate()) {
      resultAnimation?.cancel();
      resultAnimation = grid.animate(
        [{ opacity: 0.63, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
      );
    }
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  search?.addEventListener('input', () => updateCatalog(true));
  category?.addEventListener('change', () => updateCatalog(true));
  crop.addEventListener('change', () => updateCatalog(true));
  form.addEventListener('reset', (event) => {
    event.preventDefault();
    if (search) search.value = '';
    if (category) category.value = '';
    crop.value = '';
    updateCatalog(true);
  });
  for (const choice of cropChoices) {
    choice.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      crop.value = choice.dataset.cropChoice;
      updateCatalog(true);
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.set('crop', crop.value);
        history.replaceState(null, '', url);
      }
    });
  }
  updateCatalog();
  form.hidden = false;
}

document.querySelectorAll('[data-enquiry]').forEach((enquiry) => {
  const elements = enquiry.elements;
  const product = elements.namedItem('product');
  const type = elements.namedItem('type');
  const error = enquiry.querySelector('.form-error');
  const ready = enquiry.querySelector('.enquiry-result');
  const requested = new URLSearchParams(location.search).get('product');
  if (!enquiry.closest('dialog') && [...product.options].some((option) => option.value === requested)) {
    product.value = requested;
    type.value = 'Product enquiry';
  }

  function showError(message, field) {
    error.textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }

  const clearStatus = () => {
    error.hidden = true;
    ready.hidden = true;
    enquiry.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
  };
  enquiry.addEventListener('input', clearStatus);
  enquiry.addEventListener('reset', clearStatus);

  enquiry.addEventListener('invalid', () => {
    ready.hidden = true;
  }, true);

  enquiry.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(enquiry);
    const value = (name) => values.get(name).trim();
    const name = value('name');
    const replyPhone = value('phone');
    const replyEmail = value('email');
    const question = value('message');
    error.hidden = true;
    ready.hidden = true;

    if (!name || !question) {
      showError('Enter your name and a message.', elements.namedItem(!name ? 'name' : 'message'));
      return;
    }
    if (!replyPhone && !replyEmail) {
      showError('Enter a phone number or email address so SPS Biotek can reply.', elements.namedItem('phone'));
      return;
    }
    const digits = replyPhone.replace(/\D/g, '').length;
    if (replyPhone && (!/^\+?[\d().\s-]+$/.test(replyPhone) || digits < 7 || digits > 15)) {
      showError('Enter a phone number with 7 to 15 digits.', elements.namedItem('phone'));
      return;
    }

    const fields = [
      ['Enquiry', type.value], ['Name', name], ['Company or farm', value('organisation')],
      ['Phone', replyPhone], ['Email', replyEmail], ['Product', product.value ? product.selectedOptions[0].textContent : ''],
    ];
    const details = fields.filter(([, content]) => content).map(([label, content]) => `${label}: ${content}`).join('\n');
    const message = `Hello SPS Biotek,\n\n${details}\n\n${question}`;
    const destination = new URL(enquiry.action);
    destination.searchParams.set('text', message);
    enquiry.querySelector('[data-whatsapp]').href = destination.href;
    enquiry.querySelector('[data-email]').href = `mailto:${enquiry.dataset.emailAddress}?subject=${encodeURIComponent(type.value)}&body=${encodeURIComponent(message)}`;
    ready.hidden = false;
    ready.querySelector('[role=status]').focus();
  });
  enquiry.hidden = false;
});

const dialog = document.querySelector('[data-enquiry-dialog]');
if (typeof dialog?.showModal === 'function') {
  const form = dialog.querySelector('[data-enquiry]');
  const product = form.elements.namedItem('product');
  let selectedCard;
  dialog.querySelector('[data-close-enquiry]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-enquire]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = trigger.dataset.enquire;
    if (![...product.options].some((option) => option.value === id)) return;
    event.preventDefault();
    if (product.value !== id) form.reset();
    product.value = id;
    selectedCard?.removeAttribute('data-selected');
    selectedCard = trigger.closest('.product-card');
    selectedCard?.setAttribute('data-selected', '');
    dialog.showModal();
    form.elements.namedItem('name').focus();
  });
}
