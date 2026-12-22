import { products, categories } from '../data/products.js';
import { business } from '../data/business.js';
import { copy } from '../data/translations.js';

export const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
export const money = (amount) => `${business.currency}${Number(amount).toFixed(2)}`;

const arrowIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>';
const bagIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>';
const facebookIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.6 21v-8.2h2.8l.42-3.2H13.6V7.55c0-.93.26-1.56 1.6-1.56h1.72V3.13c-.3-.04-1.34-.13-2.55-.13-2.52 0-4.25 1.54-4.25 4.36V9.6H7.26v3.2h2.86V21h3.48Z"/></svg>';
const whatsappIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 11.8a8.3 8.3 0 0 1-12.2 7.3L4 20l1-4a8.3 8.3 0 1 1 15.3-4.2Z"/><path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .5.5.9 1.2 1.5 2.1 1.9.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.7c.2.1.4.2.4.4 0 .3-.2 1.2-.8 1.6-.5.4-1.2.6-1.9.4-1.2-.3-2.7-1-4.1-2.3-1.2-1.1-2-2.5-2.2-3.6-.2-.7.1-1.3.4-1.6Z"/></svg>';

export function renderFilters(activeCategory, language) {
  const labels = copy[language].categories;
  const icons = {
    all: '<svg viewBox="0 0 24 24"><path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9l2-5.5Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>',
    bread: '<svg viewBox="0 0 24 24"><path d="M4 10.5c0-3.5 3.5-6 8-6s8 2.5 8 6v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7Z"/><path d="M8 8.5v3M12 7.5v3M16 8.5v3"/></svg>',
    local: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 5l9 6.5V20H3v-8.5Z"/><path d="M8 20v-5h8v5M7 11h.01M12 10h.01M17 11h.01"/></svg>',
    sweets: '<svg viewBox="0 0 24 24"><path d="M5 14.5c0-4.1 3.1-7.5 7-7.5s7 3.4 7 7.5v2.2A2.3 2.3 0 0 1 16.7 19H7.3A2.3 2.3 0 0 1 5 16.7v-2.2Z"/><path d="M8.5 12.5c.8-1.8 2.1-2.7 3.5-2.7 1.8 0 3.1 1 3.8 2.7M9 19v1M15 19v1"/></svg>',
    pastries: '<svg viewBox="0 0 24 24"><path d="M4 17.5 7 8c.5-1.7 2.3-2.6 4-2l2 .8 2-.8c1.7-.6 3.5.3 4 2l3 9.5H4Z"/><path d="M7 14c2-1 3.7-1 5 0 1.3-1 3-1 5 0M9 9.5l1 1M15 9.5l-1 1"/></svg>'
  };
  return categories.map(category => `
    <button type="button" class="filter-chip ${activeCategory === category.id ? 'is-active' : ''}" data-category="${category.id}" aria-pressed="${activeCategory === category.id}">
      <span class="filter-chip-mark" aria-hidden="true">${icons[category.id] || icons.all}</span>
      <span>${escapeHTML(labels[category.id] || category[language])}</span>
    </button>`).join('');
}

export function renderProducts({ activeCategory, search, language }) {
  const term = search.trim().toLocaleLowerCase(language === 'ar' ? 'ar' : 'en');
  const visible = products.filter(product => {
    const categoryMatch = activeCategory === 'all' || product.category === activeCategory;
    const searchable = `${product.name.ar} ${product.name.en} ${product.description.ar} ${product.description.en}`.toLocaleLowerCase();
    return categoryMatch && (!term || searchable.includes(term));
  });
  if (!visible.length) {
    return `<div class="empty-results"><p>${escapeHTML(copy[language].noResults)}</p><button type="button" data-clear-search>${escapeHTML(copy[language].clearSearch)}</button></div>`;
  }
  return visible.map((product, index) => `
    <article class="product-card" data-product-card="${product.id}">
      <button class="product-media" type="button" data-product-detail="${product.id}" aria-label="${escapeHTML(copy[language].details)}: ${escapeHTML(product.name[language])}">
        <img src="${escapeHTML(product.image.remote)}" data-fallback="${escapeHTML(product.image.path)}" alt="${escapeHTML(product.name[language])}" loading="lazy" decoding="async" width="640" height="560" sizes="(max-width: 560px) 48vw, (max-width: 980px) 32vw, 25vw" />
        <span class="product-category-tag">${escapeHTML(copy[language].categories[product.category])}</span>
        ${product.featured ? '<span class="product-featured" aria-label="Featured">✦</span>' : ''}
        <span class="product-view-arrow" aria-hidden="true">${arrowIcon}</span>
      </button>
      <div class="product-info">
        <div class="product-title-row"><h3>${escapeHTML(product.name[language])}</h3><strong class="product-price">${money(product.price)}</strong></div>
        <p class="product-description">${escapeHTML(product.description[language])}</p>
        <div class="product-card-actions">
          <span class="product-unit">${escapeHTML(product.unit[language])}</span>
          <div class="product-card-button-row">
            <button type="button" class="product-view-details" data-product-detail="${product.id}">${escapeHTML(copy[language].viewDetails)}</button>
            <button type="button" class="product-add" data-add-product="${product.id}">${escapeHTML(copy[language].add)}</button>
          </div>
        </div>
      </div>
    </article>`).join('');
}

export function renderProductDetail(product, language, quantity = 1) {
  return `
    <div class="product-detail-layout product-page-detail">
      <div class="product-detail-photo"><img src="${escapeHTML(product.image.remote)}" data-fallback="${escapeHTML(product.image.path)}" alt="${escapeHTML(product.name[language])}" loading="eager" decoding="async" fetchpriority="high" width="900" height="900" /></div>
      <div class="product-detail-copy">
        <span class="product-category-tag">${escapeHTML(copy[language].categories[product.category])}</span>
        <h1 id="product-page-heading" tabindex="-1">${escapeHTML(product.name[language])}</h1>
        <p>${escapeHTML(product.description[language])}</p>
        <div class="product-detail-price">${money(product.price)} <span class="product-detail-unit">/ ${escapeHTML(product.unit[language])}</span></div>
        <div class="product-detail-quantity-wrap">
          <label for="product-detail-quantity">${escapeHTML(copy[language].quantity)}</label>
          <div class="product-detail-quantity-control">
            <button type="button" data-detail-quantity-change="-1" aria-label="${escapeHTML(copy[language].cartDecrease)}">−</button>
            <input id="product-detail-quantity" data-detail-quantity type="number" min="1" max="99" step="1" inputmode="numeric" value="${Math.max(1, Math.min(99, Number(quantity) || 1))}" aria-label="${escapeHTML(copy[language].quantity)}" />
            <button type="button" data-detail-quantity-change="1" aria-label="${escapeHTML(copy[language].cartIncrease)}">+</button>
          </div>
        </div>
        <div class="product-detail-actions">
          <button class="button button-gold" type="button" data-add-product="${product.id}" data-use-detail-quantity><span>${escapeHTML(copy[language].add)}</span></button>
          <button class="detail-back" type="button" data-product-back>${escapeHTML(copy[language].back)}</button>
        </div>
      </div>
    </div>`;
}

export function renderPhoneLinks(language) {
  const contacts = business.phones.filter(contact => /^\d{8,15}$/.test(contact.whatsapp || ''));
  return contacts.map(contact => `
    <a class="phone-link" href="https://wa.me/${escapeHTML(contact.whatsapp)}" target="_blank" rel="noopener noreferrer">
      <span class="phone-link-icon">${whatsappIcon}</span>
      <span class="phone-link-copy"><strong>${escapeHTML(contact.name || (language === 'ar' ? 'WhatsApp' : 'WhatsApp'))}</strong><small>${escapeHTML(contact.display || contact.whatsapp)}</small></span>
      <span class="phone-arrow">${arrowIcon}</span>
    </a>`).join('');
}

export function renderContactOptions(language) {
  const contacts = business.phones.filter(contact => /^\d{8,15}$/.test(contact.whatsapp || ''));
  if (!contacts.length) {
    return `<a class="contact-option facebook-contact-option" href="${escapeHTML(business.facebook)}" target="_blank" rel="noopener noreferrer">
      <span class="contact-option-icon facebook-option-icon">${facebookIcon}</span>
      <span><strong>${language === 'ar' ? 'صفحة البركة على Facebook' : 'Al Baraka on Facebook'}</strong><small>${language === 'ar' ? 'فتح الصفحة والتواصل مع المخبز' : 'Open the page and contact the bakery'}</small></span>
      <span class="contact-option-arrow">${arrowIcon}</span>
    </a><p class="contact-fallback-note">${escapeHTML(copy[language].facebookFallbackNote)}</p>`;
  }
  return contacts.map(contact => `
    <button type="button" class="contact-option" data-contact-id="${escapeHTML(contact.id)}">
      <span class="contact-option-icon whatsapp-option-icon">${whatsappIcon}</span>
      <span><strong>${escapeHTML(contact.name || 'WhatsApp')}</strong><small>${escapeHTML(contact.display || contact.whatsapp)}</small></span>
      <span class="contact-option-arrow">${arrowIcon}</span>
    </button>`).join('') + `
    <a class="contact-option facebook-contact-option" href="${escapeHTML(business.facebook)}" target="_blank" rel="noopener noreferrer">
      <span class="contact-option-icon facebook-option-icon">${facebookIcon}</span>
      <span><strong>${language === 'ar' ? 'صفحة البركة على Facebook' : 'Al Baraka on Facebook'}</strong><small>${language === 'ar' ? 'فتح الصفحة الرسمية' : 'Open the Facebook page'}</small></span>
      <span class="contact-option-arrow">${arrowIcon}</span>
    </a><p class="contact-fallback-note">${escapeHTML(copy[language].facebookFallbackNote)}</p>`;
}

export function renderCartLines(cart, language) {
  const entries = [...cart.entries()];
  if (!entries.length) return `<div class="cart-empty"><span class="cart-empty-icon">${bagIcon}</span><strong>${escapeHTML(copy[language].cartEmpty)}</strong><a href="#catalog" data-close-cart>${escapeHTML(copy[language].browse)}</a></div>`;
  return entries.map(([id, quantity]) => {
    const product = products.find(item => item.id === id);
    if (!product) return '';
    return `<article class="cart-line" data-cart-line="${escapeHTML(id)}">
      <div class="cart-line-thumb"><img src="${escapeHTML(product.image.remote)}" data-fallback="${escapeHTML(product.image.path)}" alt="" loading="lazy" decoding="async" width="120" height="120" /></div>
      <div class="cart-line-info"><strong>${escapeHTML(product.name[language])}</strong><small>${money(product.price)} · ${escapeHTML(product.unit[language])}</small></div>
      <button class="cart-line-remove" type="button" data-cart-remove="${escapeHTML(id)}" aria-label="${escapeHTML(copy[language].cartRemove)}">×</button>
      <div class="cart-line-controls" aria-label="${escapeHTML(copy[language].quantity)}">
        <button class="qty-button qty-decrease" type="button" data-cart-change="${escapeHTML(id)}" data-delta="-1" aria-label="${escapeHTML(copy[language].cartDecrease)}">−</button>
        <span class="qty-value" aria-live="polite">${quantity}</span>
        <button class="qty-button qty-increase" type="button" data-cart-change="${escapeHTML(id)}" data-delta="1" aria-label="${escapeHTML(copy[language].cartIncrease)}">+</button>
      </div>
      <strong class="cart-line-price">${money(product.price * quantity)}</strong>
    </article>`;
  }).join('');
}
