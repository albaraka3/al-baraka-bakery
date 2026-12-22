import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { business } from '../site/js/data/business.js';
import { products, categories } from '../site/js/data/products.js';
import { copy } from '../site/js/data/translations.js';
import { renderCartLines, renderProducts, renderProductDetail, renderContactOptions } from '../site/js/modules/render.js';
import { videoScenes } from '../site/js/data/video-scenes.js';

const storage = new Map();
globalThis.localStorage = {
  getItem(key) { return storage.get(key) ?? null; },
  setItem(key, value) { storage.set(key, String(value)); },
  removeItem(key) { storage.delete(key); }
};
const { cart } = await import('../site/js/modules/cart.js');
cart.clear();
cart.add('tortilla');
cart.add('tortilla', 2);
assert.equal(cart.items.get('tortilla'), 3);
cart.change('tortilla', -1);
assert.equal(cart.items.get('tortilla'), 2);
cart.remove('tortilla');
assert.equal(cart.hasItems(), false, 'the remove action deletes the entire line item');
const renderedCart = renderCartLines(new Map([['barazek', 2]]), 'ar');
assert.ok(renderedCart.includes('data-cart-remove=\"barazek\"'));
assert.ok(renderedCart.includes('data-cart-change=\"barazek\" data-delta=\"1\"'));
assert.ok(renderedCart.includes('data-cart-change=\"barazek\" data-delta=\"-1\"'));

assert.equal(business.name, 'البركة');
assert.equal(business.city, 'الخليل');
assert.equal(business.area, 'أبو كتيلة');
assert.deepEqual(business.hours, { ar: 'على مدار الساعة · 24/7', en: 'Open 24 hours · 7 days' }, 'opening hours are centrally configurable in both languages');
assert.deepEqual(business.phones, [], 'contact numbers remain blank until the owner adds them');
assert.equal(business.location.zoom, 15, 'map is intentionally zoomed out slightly');
assert.match(business.mapEmbed, /z=15/);
assert.match(business.mapEmbed, /maps\.google\.com\/maps\?q=31\.553712956102235%2C35\.083963690248396/);
assert.match(business.mapLink, /destination=31\.553712956102235%2C35\.083963690248396/);
assert.match(business.mapLink, /\/dir\//, 'map action opens directions');
assert.equal(business.developer.url, 'https://omar-i9.github.io/omar-i9/');
assert.equal(business.developer.role, 'مبرمج ومطور مواقع ويب وبرامج وتطبيقات متقدمة');

assert.equal(products.length, 12);
assert.equal(new Set(products.map(product => product.id)).size, products.length, 'product IDs must be unique');
assert.ok(products.every(product => Number.isFinite(product.price) && product.price >= 0));
assert.ok(products.every(product => product.image.path.startsWith('/images/')));
assert.ok(categories.some(category => category.id === 'sweets'));
assert.ok(products.some(product => product.id === 'barazek'));

for (const language of ['ar', 'en']) {
  for (const key of ['mapDirections', 'back', 'cartTotal', 'cartSubtotal', 'add', 'viewDetails', 'quantity', 'facebookFallbackNote', 'mobileVideoPlay', 'mobileVideoAccessibleLabel', 'mobileVideoFullscreen', 'cartRemove', 'cartIncrease', 'cartDecrease', 'cartButtonLabel', 'cartHelper']) {
    assert.ok(copy[language][key], `${language}.${key} translation exists`);
  }
}

const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
const story = await readFile(new URL('../site/js/modules/story.js', import.meta.url), 'utf8');
const main = await readFile(new URL('../site/js/main.js', import.meta.url), 'utf8');
const render = await readFile(new URL('../site/js/modules/render.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../site/css/polish-v5.css', import.meta.url), 'utf8');
const cartCss = await readFile(new URL('../site/css/cart-ui-v6.css', import.meta.url), 'utf8');
const v54Css = await readFile(new URL('../site/css/v5-4-enhancements.css', import.meta.url), 'utf8');
const videoScenesSource = await readFile(new URL('../site/js/data/video-scenes.js', import.meta.url), 'utf8');
const footerNavCss = await readFile(new URL('../site/css/footer-nav-v5-2.css', import.meta.url), 'utf8');
const developerSignatureCss = await readFile(new URL('../site/css/developer-signature-v5-3.css', import.meta.url), 'utf8');
const mobileFooterCss = await readFile(new URL('../site/css/mobile-footer-v5-5.css', import.meta.url), 'utf8');
const languageModule = await readFile(new URL('../site/js/modules/language.js', import.meta.url), 'utf8');
const navigationModule = await readFile(new URL('../site/js/modules/navigation.js', import.meta.url), 'utf8');
const cartModule = await readFile(new URL('../site/js/modules/cart.js', import.meta.url), 'utf8');

for (const selector of ['id="product-page"', 'id="cart-fab"', 'id="branch-map"', 'class="map-marker-label"', 'id="developer-link"', 'footer-developer-group', 'developer-signature-title', 'developer-signature-role']) {
  assert.ok(html.includes(selector), `HTML contains ${selector}`);
}
assert.ok(story.includes("document.body.classList.toggle('after-intro'"));
assert.ok(story.includes("revealHeader(clamp((progress - 0.84) / 0.14))"));
assert.ok(main.includes('alBarakaReturnScroll'));
assert.ok(main.includes('productReturnFocus'));
assert.ok(main.includes("focus({ preventScroll: true })"));
assert.ok(render.includes('id="product-page-heading" tabindex="-1"'));
assert.ok(main.includes('money(cartTotal())'));
assert.ok(render.includes('data-product-detail'));
assert.ok(render.includes('data-contact-id'));
assert.ok(css.includes('height: 650svh'));
assert.ok(css.includes('height: 700svh'));
assert.ok(css.includes('.filter-chip-mark svg'));
assert.ok(css.includes('border: 0; border-radius: 0; background: transparent'));
assert.ok(cartCss.includes('.cart-fab {'));
assert.ok(cartCss.includes('.cart-modal-layer .cart-sheet'));
assert.ok(developerSignatureCss.includes('.developer-signature-title {'));
assert.ok(developerSignatureCss.includes('.developer-signature-role {'));
assert.ok(developerSignatureCss.includes('.developer-signature-link {'));
assert.ok(html.includes('/css/developer-signature-v5-3.css'));
assert.ok(footerNavCss.includes('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)'));
assert.ok(footerNavCss.includes('.mobile-nav:not([hidden])'));
assert.ok(html.indexOf('footer-developer-group') > html.indexOf('<footer class="site-footer">'), 'developer credit is integrated into the unified bakery footer');
assert.ok(html.includes('data-i18n="developerByline"'));
assert.ok(html.includes('data-i18n="developerRole"'));
assert.ok(html.includes('data-i18n="developerVisit"'));
assert.ok(html.includes('data-i18n-aria-label="developerVisit"'));
assert.ok(languageModule.includes('[data-i18n-aria-label]'));
assert.ok(navigationModule.includes('.desktop-nav .nav-link, .mobile-nav a'));
assert.ok(navigationModule.includes("event.key !== 'Escape'"));
assert.ok(navigationModule.includes("setAttribute('aria-current', 'location')"));
assert.ok(html.includes('class="footer-unified-meta"') && html.includes('data-i18n="allRights"') && html.includes('data-i18n="navHome"'), 'rights and home navigation share the unified footer');
assert.ok(html.includes('/css/mobile-footer-v5-5.css'));
assert.ok(html.includes('viewport-fit=cover'));
assert.ok(mobileFooterCss.includes('scroll-margin-top: calc(var(--header-height) + env(safe-area-inset-top, 0px) + 14px)'));
assert.ok(mobileFooterCss.includes('.mobile-video-fullscreen {\n    display: none !important;'));
assert.ok(mobileFooterCss.includes('padding-block-start: calc(var(--header-height) + env(safe-area-inset-top, 0px) + 22px)'));
assert.ok(mobileFooterCss.includes('background: linear-gradient(118deg, #2b1c10 0%, #3a2816 52%, #2d1e11 100%) !important'));
assert.ok(mobileFooterCss.includes('grid-template-columns: repeat(2, minmax(0, 1fr))'));
assert.equal(copy.ar.add, 'الطلب');
assert.equal(copy.ar.viewDetails, 'التفاصيل');
assert.equal(copy.en.add, 'Order');
assert.equal(copy.en.viewDetails, 'Details');
assert.equal(copy.ar.developerName, 'عمر');
assert.equal(copy.en.developerName, 'Omar');
assert.ok(copy.ar.developerVisit.includes('موقعي الشخصي'));
assert.ok(copy.en.developerVisit.includes('personal website'));
assert.ok(developerSignatureCss.includes('background: linear-gradient(180deg, #fbf8f1 0%, #f8f3e9 100%)'));
assert.ok(render.includes('data-cart-remove=\"'));
assert.ok(cartModule.includes('remove(id)'));
assert.ok(main.includes('cart.remove(removeButton.dataset.cartRemove)'));
assert.ok(!html.includes('id="cart-dock"') && !html.includes('id="mobile-order-shortcut"'), 'old floating bars must be removed');



// V5.4: navigation order must match on desktop and mobile.
const desktopNav = html.match(/<nav class="desktop-nav"[\s\S]*?<\/nav>/)?.[0] || '';
const mobileNav = html.match(/<nav class="mobile-nav"[\s\S]*?<\/nav>/)?.[0] || '';
for (const [name, nav] of [['desktop', desktopNav], ['mobile', mobileNav]]) {
  const hrefs = [...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(hrefs, ['home', 'story', 'catalog', 'visit'], `${name} navigation order is Home, About, Products, Location`);
}

// Product cards provide independent details and add-to-cart actions; product detail has a bounded quantity selector.
const renderedProducts = renderProducts({ activeCategory: 'all', search: '', language: 'ar' });
assert.ok(renderedProducts.includes('data-product-detail="tortilla"'));
assert.ok(renderedProducts.includes('data-add-product="tortilla"'));
assert.ok(renderedProducts.includes(copy.ar.viewDetails));
assert.ok(renderedProducts.indexOf('data-product-detail="tortilla"') < renderedProducts.indexOf('data-add-product="tortilla"'));
const detailMarkup = renderProductDetail(products[0], 'ar', 3);
assert.ok(detailMarkup.includes('data-detail-quantity'));
assert.ok(detailMarkup.includes('data-use-detail-quantity'));
assert.ok(detailMarkup.includes('value="3"'));
assert.ok(detailMarkup.includes(`product-detail-unit\">/ ${products[0].unit.ar}`));
assert.ok(!detailMarkup.includes('class=\"button-arrow\"'), 'product detail order action has no decorative icon');
assert.ok(renderContactOptions('ar').includes(copy.ar.facebookFallbackNote), 'Facebook is explicitly described as an inquiry channel, not an order API');

// Scene timing follows the supplied 10.04-second intro clip and has bilingual descriptions.
assert.equal(videoScenes[0].start, 0);
for (let index = 0; index < videoScenes.length; index += 1) {
  const scene = videoScenes[index];
  assert.ok(scene.end > scene.start, `${scene.id} has a positive duration`);
  for (const language of ['ar', 'en']) {
    assert.ok(scene.title[language], `${scene.id} has a ${language} title`);
    assert.ok(scene.description[language], `${scene.id} has a ${language} description`);
  }
  if (index > 0) assert.equal(scene.start, videoScenes[index - 1].end, 'scene intervals are contiguous');
}
assert.ok(videoScenes.at(-1).end >= 10.04, 'scene coverage reaches the supplied video duration');
assert.ok(videoScenesSource.includes('فحص إطارات الملف الأصلي al-baraka-intro.mp4'));

// Mobile intro is an inline tap-to-play video without native controls or fullscreen controls.
const mobileVideoTag = html.match(/<video id="al-baraka-mobile-video"[^>]*>/)?.[0] || '';
assert.ok(!/\bcontrols(?:\s|=|>)/i.test(mobileVideoTag), 'mobile video must not expose native playback controls');
assert.ok(mobileVideoTag.includes('playsinline'));
assert.ok(mobileVideoTag.includes('preload="none"'));
assert.ok(mobileVideoTag.includes('disablepictureinpicture'));
assert.ok(!/\bautoplay\b/i.test(mobileVideoTag));
assert.ok(html.includes('id="mobile-video-play"'));
assert.ok(!html.includes('id="mobile-video-fullscreen"'));
assert.ok(html.includes('/videos/al-baraka-intro.mp4'));
assert.ok(story.includes("video.removeAttribute(\'controls\')"));
assert.ok(story.includes("video.addEventListener('click'"));
assert.ok(story.includes("window.matchMedia('(min-width: 781px)')"));
assert.ok(story.includes("window.matchMedia('(max-width: 780px)')"));
assert.ok(story.includes("window.addEventListener('al-baraka:language-change'"));
assert.ok(story.includes("video.addEventListener('timeupdate'"));
assert.ok(story.includes('updateScene(video.currentTime, true)'), 'scene text is forcibly refreshed when language changes within the same scene');
assert.ok(html.includes('data-business-hours'), 'opening-hours display reads from centralized business settings');
assert.ok(languageModule.includes('business.hours?.[currentLanguage]'), 'opening hours are rendered from the centralized bilingual setting');
assert.ok(story.includes("video.preload = 'auto'"), 'desktop scroll-controlled video retains its lazy-to-desktop loading path');
assert.ok(main.includes("new CustomEvent('al-baraka:language-change'"));
assert.ok(v54Css.includes('.mobile-video-shell'));
assert.ok(v54Css.includes('@media (max-width: 780px)'));
assert.ok(v54Css.includes('@media (max-width: 600px)'));
assert.ok(v54Css.includes('@media (max-width: 390px)'));
assert.ok(v54Css.includes('@media (min-width: 781px)'));

// Cart footer separates subtotal from estimated total and preserves the existing no-phone policy.
assert.ok(html.includes('id="cart-subtotal"'));
assert.ok(html.includes('id="cart-modal-total"'));
assert.ok(main.includes('cartReturnFocus'));
assert.ok(main.includes('business.name} · ${business.city} – ${business.area}'));
assert.deepEqual(business.phones, [], 'V5.4 does not introduce any business phone number');

assert.ok(!html.includes('صور تجريبية') && !html.includes('أسعار تجريبية'), 'public HTML must not show internal editorial warnings');
console.log(`Site tests passed (${products.length} products, ${categories.length} categories, bilingual scene data, mobile/desktop video modes, navigation order, product actions, cart, map and contact fallbacks).`);
