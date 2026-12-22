import { copy } from '../data/translations.js';
import { business } from '../data/business.js';

export let currentLanguage = localStorage.getItem('al-baraka-language') === 'en' ? 'en' : 'ar';

export function applyLanguage(language) {
  currentLanguage = language === 'en' ? 'en' : 'ar';
  const strings = copy[currentLanguage];
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
  document.body.classList.toggle('lang-en', currentLanguage === 'en');
  document.title = currentLanguage === 'ar' ? 'البركة | الخليل – أبو كتيلة' : 'Al Baraka | Hebron – Abu Quteila';
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = currentLanguage === 'ar'
    ? 'البركة في الخليل – أبو كتيلة. تصفّحوا تشكيلة الخبز والمخبوزات والحلويات وتواصلوا معنا مباشرة.'
    : 'Al Baraka in Hebron – Abu Quteila. Browse breads, baked goods and sweets at Al Baraka in Hebron.';
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.dataset.i18n;
    if (strings[key] !== undefined) element.textContent = strings[key];
  });
  document.querySelectorAll('[data-business-hours]').forEach(element => {
    element.textContent = business.hours?.[currentLanguage] || '';
  });
  document.querySelectorAll('[data-i18n-multiline]').forEach(element => {
    const key = element.dataset.i18nMultiline;
    if (strings[key] !== undefined) element.textContent = strings[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    const key = element.dataset.i18nPlaceholder;
    if (strings[key] !== undefined) element.setAttribute('placeholder', strings[key]);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
    const key = element.dataset.i18nAriaLabel;
    if (strings[key] !== undefined) element.setAttribute('aria-label', strings[key]);
  });
  document.querySelectorAll('[data-brand-ar]').forEach(el => el.textContent = currentLanguage === 'ar' ? 'البركة' : 'Al Baraka');
  document.querySelectorAll('[data-brand-en]').forEach(el => el.textContent = currentLanguage === 'ar' ? 'AL BARAKA' : 'HEBRON · PALESTINE');
  document.querySelectorAll('[data-brand-tagline]').forEach(el => el.textContent = currentLanguage === 'ar' ? 'البركة · الخليل – أبو كتيلة' : 'Al Baraka · Hebron – Abu Quteila');
  localStorage.setItem('al-baraka-language', currentLanguage);
  return currentLanguage;
}
