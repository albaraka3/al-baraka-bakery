import { business } from './data/business.js';
import { products } from './data/products.js';
import { copy } from './data/translations.js';
import { cart } from './modules/cart.js';
import { currentLanguage, applyLanguage } from './modules/language.js';
import { renderFilters, renderProducts, renderProductDetail, renderPhoneLinks, renderContactOptions, renderCartLines, money } from './modules/render.js';
import { initVideoScrub, initMobileIntroVideo, initReveal } from './modules/story.js';
import { initNavigation } from './modules/navigation.js';

let language = currentLanguage;
let activeCategory = 'all';
let searchTerm = '';
let activeProductId = null;
let activeProductQuantity = 1;
let productReturnScroll = 0;
let productReturnFocus = null;
let modalReturnFocus = null;
let toastTimer = null;

const $ = (selector, root = document) => root.querySelector(selector);
const contactModal = $('#contact-modal');
const cartModal = $('#cart-modal');
const productPage = $('#product-page');
const mainContent = $('#main-content');

function updateCatalog() {
  $('#category-filters').innerHTML = renderFilters(activeCategory, language);
  $('#product-grid').innerHTML = renderProducts({ activeCategory, search: searchTerm, language });
}

function updateContactOptions() {
  $('#contact-options').innerHTML = renderContactOptions(language);
  $('#phone-list').innerHTML = renderPhoneLinks(language);
}

function cartTotal() {
  return [...cart.items.entries()].reduce((total, [id, quantity]) => {
    const product = products.find(item => item.id === id);
    return total + (product ? product.price * quantity : 0);
  }, 0);
}

function updateCartUI() {
  const count = cart.count;
  const fab = $('#cart-fab');
  fab.hidden = count === 0;
  fab.setAttribute('aria-label', `${copy[language].cartButtonLabel} (${count})`);
  $('#cart-fab-count').textContent = String(count);
  document.body.classList.toggle('has-cart-items', count > 0);
  $('#cart-lines').innerHTML = renderCartLines(cart.items, language);
  $('#cart-subtotal').textContent = money(cartTotal());
  $('#cart-modal-total').textContent = money(cartTotal());
  $('#send-cart-order').disabled = count === 0;
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function showModal(modal, returnFocus = document.activeElement) {
  modalReturnFocus = returnFocus instanceof HTMLElement ? returnFocus : null;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  const closeButton = $('.modal-close', modal);
  window.setTimeout(() => closeButton?.focus(), 0);
}

function hideModal(modal, restoreFocus = true) {
  modal.hidden = true;
  if (contactModal.hidden && cartModal.hidden) {
    document.body.classList.remove('modal-open');
    if (restoreFocus && modalReturnFocus?.isConnected) modalReturnFocus.focus();
    modalReturnFocus = null;
  }
}

function showProductPage(id) {
  const product = products.find(item => item.id === id);
  if (!product) return false;
  activeProductId = id;
  activeProductQuantity = 1;
  $('#product-detail-content').innerHTML = renderProductDetail(product, language, activeProductQuantity);
  $('#product-page-breadcrumb-name').textContent = product.name[language];
  mainContent.hidden = true;
  productPage.hidden = false;
  document.body.classList.add('product-page-active');
  window.scrollTo({ top: 0, behavior: 'auto' });
  window.requestAnimationFrame(() => $('#product-page-heading')?.focus({ preventScroll: true }));
  return true;
}

function openProduct(id, pushHistory = true) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  if (pushHistory) {
    productReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    productReturnScroll = window.scrollY;
    history.pushState({
      ...(history.state || {}),
      alBarakaProduct: id,
      alBarakaDirect: false,
      alBarakaReturnScroll: productReturnScroll
    }, '', `#product/${encodeURIComponent(id)}`);
  } else if (!history.state?.alBarakaProduct) {
    productReturnScroll = 0;
    history.replaceState({ ...(history.state || {}), alBarakaProduct: id, alBarakaDirect: true, alBarakaReturnScroll: 0 }, '', `#product/${encodeURIComponent(id)}`);
  }
  showProductPage(id);
}

function restoreCatalog(scrollY = productReturnScroll) {
  activeProductId = null;
  productPage.hidden = true;
  mainContent.hidden = false;
  document.body.classList.remove('product-page-active');
  window.requestAnimationFrame(() => {
    window.scrollTo({ top: Math.max(0, Number(scrollY) || 0), behavior: 'auto' });
    if (productReturnFocus?.isConnected) productReturnFocus.focus({ preventScroll: true });
    productReturnFocus = null;
  });
}

function closeProduct() {
  if (!activeProductId) return;
  if (history.state?.alBarakaProduct && !history.state?.alBarakaDirect) {
    history.back();
    return;
  }
  const directRoute = Boolean(history.state?.alBarakaDirect);
  history.replaceState({ ...(history.state || {}), alBarakaProduct: null, alBarakaDirect: false }, '', '#catalog');
  restoreCatalog(directRoute ? 0 : productReturnScroll);
  if (directRoute) window.requestAnimationFrame(() => $('#catalog').scrollIntoView({ block: 'start', behavior: 'auto' }));
}

function openContact(returnFocus = document.activeElement) {
  updateContactOptions();
  showModal(contactModal, returnFocus);
}

function openCart() {
  updateCartUI();
  showModal(cartModal);
}

function buildWhatsAppMessage() {
  const text = copy[language];
  if (!cart.hasItems()) {
    const general = language === 'ar'
      ? 'مرحباً، أود الاستفسار عن المنتجات المتوفرة لدى البركة.'
      : 'Hello, I would like to ask about the products currently available at Al Baraka.';
    return `${general}\n${text.orderMessageEnd}`;
  }
  const lines = [...cart.items.entries()].map(([id, quantity]) => {
    const product = products.find(item => item.id === id);
    if (!product) return '';
    const lineTotal = product.price * quantity;
    return `• ${product.name[language]} × ${quantity} — ${money(product.price)} / ${product.unit[language]} = ${money(lineTotal)}`;
  }).filter(Boolean);
  return `${text.orderMessageIntro}\n${business.name} · ${business.city} – ${business.area}\n\n${lines.join('\n')}\n\n${text.cartTotal}: ${money(cartTotal())}\n${text.orderMessageEnd}`;
}

function sendToContact(contactId) {
  const contact = business.phones.find(item => item.id === contactId && /^\d{8,15}$/.test(item.whatsapp || ''));
  if (!contact) return;
  const url = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(buildWhatsAppMessage())}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  hideModal(contactModal);
  if (cart.hasItems()) {
    cart.clear();
    updateCartUI();
    hideModal(cartModal);
  }
}

function addProduct(id, quantity = 1) {
  const product = products.find(item => item.id === id);
  const safeQuantity = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
  if (!product) return;
  cart.add(id, safeQuantity);
  updateCartUI();
  showToast(language === 'ar' ? `تمت إضافة ${safeQuantity} من ${product.name.ar} إلى الطلب` : `${safeQuantity} × ${product.name.en} added to your order`);
}

function handleImageFallback(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.fallback) return;
  if (image.src.endsWith(image.dataset.fallback)) return;
  image.src = image.dataset.fallback;
  image.classList.add('product-image-failed');
}

function switchLanguage() {
  const main = $('#main-content');
  const header = $('.site-header');
  const page = $('#product-page');
  main.classList.add('language-fading');
  header.classList.add('language-fading');
  page.classList.add('language-fading');
  window.setTimeout(() => {
    language = applyLanguage(language === 'ar' ? 'en' : 'ar');
    window.dispatchEvent(new CustomEvent('al-baraka:language-change', { detail: { language } }));
    updateCatalog();
    updateContactOptions();
    updateCartUI();
    if (activeProductId) {
      const product = products.find(item => item.id === activeProductId);
      if (product) {
        $('#product-detail-content').innerHTML = renderProductDetail(product, language, activeProductQuantity);
        $('#product-page-breadcrumb-name').textContent = product.name[language];
      }
    }
    main.classList.remove('language-fading');
    header.classList.remove('language-fading');
    page.classList.remove('language-fading');
  }, 190);
}

// Use manual scroll restoration so product routes can return to the exact catalog position.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Initial browser history state keeps product details inside the site.
history.replaceState({ ...(history.state || {}), alBarakaHome: true }, '', location.href);
applyLanguage(language);
updateCatalog();
updateContactOptions();
updateCartUI();
$('#current-year').textContent = String(new Date().getFullYear());
$('#branch-map').src = business.mapEmbed;
$('#map-open-link').href = business.mapLink;
$('#facebook-link').href = business.facebook;
$('#footer-facebook-link').href = business.facebook;
$('#developer-link').href = business.developer.url;
$('#developer-name').textContent = language === 'en' ? 'Omar' : business.developer.name;
initNavigation();
initVideoScrub();
initMobileIntroVideo();
initReveal();

// Restore direct product links and forward navigation to a product detail route.
const directProduct = location.hash.match(/^#product\/([^/?#]+)/);
if (directProduct) openProduct(decodeURIComponent(directProduct[1]), false);

// Image errors fall back to local category illustrations; native lazy loading limits initial mobile downloads.
document.addEventListener('error', handleImageFallback, true);

document.addEventListener('click', event => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const categoryButton = target.closest('[data-category]');
  if (categoryButton) {
    activeCategory = categoryButton.dataset.category || 'all';
    updateCatalog();
    return;
  }

  const detailQuantityButton = target.closest('[data-detail-quantity-change]');
  if (detailQuantityButton) {
    const input = $('#product-detail-quantity');
    const next = Math.max(1, Math.min(99, (Number(input?.value) || 1) + Number(detailQuantityButton.dataset.detailQuantityChange || 0)));
    if (input) input.value = String(next);
    activeProductQuantity = next;
    return;
  }

  const addButton = target.closest('[data-add-product]');
  if (addButton) {
    const quantity = addButton.hasAttribute('data-use-detail-quantity') ? activeProductQuantity : 1;
    addProduct(addButton.dataset.addProduct, quantity);
    return;
  }

  const detailButton = target.closest('[data-product-detail]');
  if (detailButton) {
    openProduct(detailButton.dataset.productDetail);
    return;
  }

  const changeButton = target.closest('[data-cart-change]');
  if (changeButton) {
    cart.change(changeButton.dataset.cartChange, Number(changeButton.dataset.delta || 0));
    updateCartUI();
    return;
  }

  const removeButton = target.closest('[data-cart-remove]');
  if (removeButton) {
    cart.remove(removeButton.dataset.cartRemove);
    updateCartUI();
    return;
  }

  if (target.closest('[data-clear-search]')) {
    searchTerm = '';
    $('#product-search').value = '';
    updateCatalog();
    return;
  }

  if (target.closest('[data-open-contact]')) { openContact(); return; }
  if (target.closest('#cart-fab')) { openCart(); return; }
  if (target.closest('#send-cart-order')) {
    if (!cart.hasItems()) { showToast(copy[language].emptyCart); return; }
    const cartReturnFocus = $('#cart-fab');
    hideModal(cartModal, false);
    openContact(cartReturnFocus);
    return;
  }
  if (target.closest('[data-contact-id]')) { sendToContact(target.closest('[data-contact-id]').dataset.contactId); return; }
  if (target.closest('[data-close-modal]')) { hideModal(contactModal); return; }
  if (target.closest('[data-close-cart]')) { hideModal(cartModal); return; }
  if (target.closest('[data-product-back]')) { closeProduct(); return; }
  if (target.closest('[data-home-link]') && activeProductId) { event.preventDefault(); closeProduct(); return; }
});

$('#product-search').addEventListener('input', event => {
  searchTerm = event.target.value || '';
  updateCatalog();
  const input = $('#product-search');
  input.focus();
  input.setSelectionRange(searchTerm.length, searchTerm.length);
});

$('#language-toggle').addEventListener('click', switchLanguage);

$('#product-detail-content').addEventListener('change', event => {
  if (event.target.matches('[data-detail-quantity]')) {
    activeProductQuantity = Math.max(1, Math.min(99, Math.floor(Number(event.target.value) || 1)));
    event.target.value = String(activeProductQuantity);
  }
});

window.addEventListener('popstate', event => {
  const match = location.hash.match(/^#product\/([^/?#]+)/);
  if (match) {
    productReturnScroll = Number(event.state?.alBarakaReturnScroll ?? productReturnScroll);
    showProductPage(decodeURIComponent(match[1]));
    return;
  }
  if (activeProductId) restoreCatalog(productReturnScroll);
});

window.addEventListener('keydown', event => {
  const openModal = !contactModal.hidden ? contactModal : (!cartModal.hidden ? cartModal : null);
  if (event.key === 'Tab' && openModal) {
    const focusable = [...openModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
    if (focusable.length) {
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }
  if (event.key === 'Escape') {
    if (activeProductId) closeProduct();
    else if (!contactModal.hidden) hideModal(contactModal);
    else if (!cartModal.hidden) hideModal(cartModal);
  }
});
