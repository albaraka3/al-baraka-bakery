const STORAGE_KEY = 'al-baraka-order-v1';

function readInitial() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return new Map(Object.entries(parsed).filter(([, value]) => Number.isInteger(value) && value > 0));
  } catch {
    return new Map();
  }
}

let items = readInitial();
const persist = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(items))); }
  catch { /* Cart remains usable for the current page even when storage is unavailable. */ }
};

export const cart = {
  get items() { return new Map(items); },
  get count() { return [...items.values()].reduce((sum, count) => sum + count, 0); },
  add(id, quantity = 1) {
    if (!id || !Number.isInteger(quantity) || quantity < 1) return;
    items.set(id, (items.get(id) || 0) + quantity);
    persist();
  },
  change(id, delta) {
    if (!id || !Number.isInteger(delta) || delta === 0) return;
    const next = (items.get(id) || 0) + delta;
    if (next <= 0) items.delete(id);
    else items.set(id, next);
    persist();
  },
  remove(id) {
    if (!id || !items.has(id)) return;
    items.delete(id);
    persist();
  },
  clear() { items = new Map(); persist(); },
  hasItems() { return items.size > 0; }
};
