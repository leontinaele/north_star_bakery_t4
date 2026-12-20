/* North Star Bakery - Touchstone 4
   Feature: a Pre-Order List the visitor builds on products.html and sends from contact.html.
   Also: form validation on contact.html and browser storage (localStorage).

   Sections in this file:
   1. Data (arrays and objects)
   2. Storage helpers
   3. Pre-order list feature (products page and contact page)
   4. Form validation (contact page)
   5. Start-up
*/

'use strict';

/* ============================================================
   1. DATA
   ============================================================ */

// Object: the localStorage keys, kept in one place so they are never mistyped.
const STORAGE_KEYS = {
  favorites: 'nsb:favorites',   // array of saved item ids
  filter: 'nsb:filter',         // last category the visitor picked
  contact: 'nsb:contact'        // { name, email } remembered after a successful send
};

// Array: the category filter buttons.
const CATEGORIES = ['All', 'Breads', 'Pastries and Cookies', 'Cakes'];

// Array of objects: every item a visitor can save. Prices match the ranges on the Products page.
const MENU_ITEMS = [
  { id: 'signature-loaf', name: 'Signature Loaf', category: 'Breads', priceLabel: '$10',
    note: 'Slow-fermented round with a golden crust and a soft, tangy crumb.' },
  { id: 'seeded-whole-grain', name: 'Seeded Whole Grain', category: 'Breads', priceLabel: '$9',
    note: 'Hearty loaf packed with sunflower, flax, and pumpkin seeds.' },
  { id: 'classic-sourdough', name: 'Classic Sourdough', category: 'Breads', priceLabel: '$8',
    note: 'Crackly crust, open crumb, and a gentle sour flavor.' },
  { id: 'family-sandwich', name: 'Family Sandwich Loaf', category: 'Breads', priceLabel: '$6',
    note: 'Soft, even slices for lunchboxes and toast.' },
  { id: 'butter-croissant', name: 'Butter Croissant', category: 'Pastries and Cookies', priceLabel: '$4',
    note: 'Flaky layers baked golden every morning.' },
  { id: 'cinnamon-roll', name: 'Cinnamon Roll', category: 'Pastries and Cookies', priceLabel: '$5',
    note: 'Warm spiral with cinnamon sugar and a light glaze.' },
  { id: 'blueberry-scone', name: 'Blueberry Scone', category: 'Pastries and Cookies', priceLabel: '$4',
    note: 'Tender and buttery with juicy blueberries.' },
  { id: 'chocolate-chunk-cookie', name: 'Chocolate Chunk Cookie', category: 'Pastries and Cookies', priceLabel: '$3',
    note: 'Thick and golden, loaded with chocolate.' },
  { id: 'vanilla-celebration-cake', name: 'Vanilla Celebration Cake', category: 'Cakes', priceLabel: 'from $35',
    note: 'Classic layers for birthdays and family gatherings.' },
  { id: 'chocolate-layer-cake', name: 'Chocolate Layer Cake', category: 'Cakes', priceLabel: 'from $45',
    note: 'Rich chocolate sponge with silky frosting.' },
  { id: 'seasonal-fruit-cake', name: 'Seasonal Fruit Cake', category: 'Cakes', priceLabel: 'from $55',
    note: 'Made to order with the best fruit of the season.' }
];

// Object: what the page is currently showing. Everything on screen is drawn from this.
const state = {
  favorites: [],   // ids of saved items
  filter: 'All'    // selected category
};

/* ============================================================
   2. STORAGE HELPERS
   ============================================================ */

// Read a value from localStorage. Returns the fallback if nothing is saved or storage is blocked.
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

// Save a value to localStorage.
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be blocked (for example in private browsing). The page still works without it.
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    // Nothing to do.
  }
}

// Load saved item ids, keeping only ids that still exist in MENU_ITEMS.
function loadFavorites() {
  const saved = readStorage(STORAGE_KEYS.favorites, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved.filter(function (id) {
    return MENU_ITEMS.some(function (item) { return item.id === id; });
  });
}

/* ============================================================
   3. PRE-ORDER LIST FEATURE
   ============================================================ */

// Small helper that builds an element, so item text is always added safely.
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function findItem(id) {
  return MENU_ITEMS.find(function (item) { return item.id === id; });
}

function isSaved(id) {
  return state.favorites.includes(id);
}

// Add the item if it is not saved, remove it if it is. Returns true when the item is now saved.
function toggleSaved(id) {
  if (isSaved(id)) {
    state.favorites = state.favorites.filter(function (savedId) { return savedId !== id; });
  } else {
    state.favorites.push(id);
  }
  writeStorage(STORAGE_KEYS.favorites, state.favorites);
  return isSaved(id);
}

function removeSaved(id) {
  state.favorites = state.favorites.filter(function (savedId) { return savedId !== id; });
  writeStorage(STORAGE_KEYS.favorites, state.favorites);
}

function clearSaved() {
  state.favorites = [];
  writeStorage(STORAGE_KEYS.favorites, state.favorites);
}

// The full item objects for every saved id.
function getSavedItems() {
  return state.favorites.map(findItem).filter(Boolean);
}

// Items to show for the selected category filter.
function getVisibleItems() {
  if (state.filter === 'All') {
    return MENU_ITEMS;
  }
  return MENU_ITEMS.filter(function (item) { return item.category === state.filter; });
}

// Text for screen readers. The element is a polite live region.
function announce(message) {
  const status = document.getElementById('menu-status');
  if (status) {
    status.textContent = message;
  }
}

function renderFilters() {
  const container = document.getElementById('filters');
  container.replaceChildren();
  CATEGORIES.forEach(function (category) {
    const button = createEl('button', 'filter-btn', category);
    button.type = 'button';
    button.dataset.category = category;
    button.setAttribute('aria-pressed', String(category === state.filter));
    container.appendChild(button);
  });
}

function renderMenu() {
  const container = document.getElementById('menu-list');
  container.replaceChildren();
  getVisibleItems().forEach(function (item) {
    const saved = isSaved(item.id);
    const card = createEl('article', 'menu-item');
    card.appendChild(createEl('h3', '', item.name));
    card.appendChild(createEl('p', 'price', item.priceLabel));
    card.appendChild(createEl('p', 'item-note', item.note));

    const button = createEl('button', 'save-btn', saved ? 'Saved' : 'Save');
    button.type = 'button';
    button.dataset.id = item.id;
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', 'Save ' + item.name);
    card.appendChild(button);
    container.appendChild(card);
  });
}

// Draws the saved list. Used on both pages. Remove buttons only appear where canRemove is true.
function renderSavedList(canRemove) {
  const list = document.getElementById('saved-list');
  const empty = document.getElementById('saved-empty');
  const count = document.getElementById('saved-count');
  const items = getSavedItems();

  list.replaceChildren();
  items.forEach(function (item) {
    const row = createEl('li', 'saved-row');
    row.appendChild(createEl('span', 'saved-name', item.name + ' (' + item.priceLabel + ')'));
    if (canRemove) {
      const remove = createEl('button', 'remove-btn', 'Remove');
      remove.type = 'button';
      remove.dataset.id = item.id;
      remove.setAttribute('aria-label', 'Remove ' + item.name + ' from my list');
      row.appendChild(remove);
    }
    list.appendChild(row);
  });

  count.textContent = String(items.length);
  empty.hidden = items.length > 0;
  list.hidden = items.length === 0;
}

// Shows or hides the buttons that only make sense when something is saved.
function updateSavedControls() {
  const hasItems = state.favorites.length > 0;
  const actions = document.getElementById('saved-actions');
  const clear = document.getElementById('clear-saved');
  const addToRequest = document.getElementById('add-saved');
  if (actions) { actions.hidden = !hasItems; }
  if (clear) { clear.hidden = !hasItems; }
  if (addToRequest) { addToRequest.hidden = !hasItems; }
}

function setFilter(category) {
  if (!CATEGORIES.includes(category)) {
    return;
  }
  state.filter = category;
  writeStorage(STORAGE_KEYS.filter, category);
  renderFilters();
  renderMenu();
  announce('Showing ' + category.toLowerCase() + '. ' + getVisibleItems().length + ' items.');
}

function handleMenuClick(event) {
  const button = event.target.closest('.save-btn');
  if (!button) {
    return;
  }
  const item = findItem(button.dataset.id);
  const nowSaved = toggleSaved(item.id);
  button.textContent = nowSaved ? 'Saved' : 'Save';
  button.setAttribute('aria-pressed', String(nowSaved));
  renderSavedList(true);
  updateSavedControls();
  announce(item.name + (nowSaved ? ' saved. ' : ' removed. ') + state.favorites.length + ' in your list.');
}

function handleSavedListClick(event) {
  const button = event.target.closest('.remove-btn');
  if (!button) {
    return;
  }
  const item = findItem(button.dataset.id);
  removeSaved(item.id);
  renderMenu();
  renderSavedList(true);
  updateSavedControls();
  announce(item.name + ' removed. ' + state.favorites.length + ' in your list.');
}

function handleFilterClick(event) {
  const button = event.target.closest('.filter-btn');
  if (button) {
    setFilter(button.dataset.category);
  }
}

function handleClearClick() {
  clearSaved();
  renderMenu();
  renderSavedList(true);
  updateSavedControls();
  announce('Your list is empty.');
}

// Products page: draw everything from stored data, then listen for clicks.
function initProductsPage() {
  state.favorites = loadFavorites();
  const savedFilter = readStorage(STORAGE_KEYS.filter, 'All');
  state.filter = CATEGORIES.includes(savedFilter) ? savedFilter : 'All';

  renderFilters();
  renderMenu();
  renderSavedList(true);
  updateSavedControls();

  document.getElementById('filters').addEventListener('click', handleFilterClick);
  document.getElementById('menu-list').addEventListener('click', handleMenuClick);
  document.getElementById('saved-list').addEventListener('click', handleSavedListClick);
  document.getElementById('clear-saved').addEventListener('click', handleClearClick);

  // If the list changes in another tab, update this one too.
  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEYS.favorites) {
      state.favorites = loadFavorites();
      renderMenu();
      renderSavedList(true);
      updateSavedControls();
    }
  });
}

/* ============================================================
   4. FORM VALIDATION (contact page)
   ============================================================ */

// Pads a number to two digits, like 7 -> "07".
function pad(number) {
  return String(number).padStart(2, '0');
}

// Today's date as YYYY-MM-DD in the visitor's own time zone.
function todayString() {
  const now = new Date();
  return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
}

// "2026-12-24" -> "Thursday, December 24"
function prettyDate(value) {
  const parts = value.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// Object of rules: one function per field. Each returns an error message, or '' when the value is fine.
const FIELD_RULES = {
  'name': function (value) {
    const text = value.trim();
    if (text === '') { return 'Enter your name.'; }
    if (text.length < 2) { return 'Your name needs at least 2 characters.'; }
    if (text.length > 80) { return 'Your name must be 80 characters or fewer.'; }
    return '';
  },
  'email': function (value) {
    const text = value.trim();
    if (text === '') { return 'Enter your email address.'; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) {
      return 'Enter a valid email address, like name@example.com.';
    }
    return '';
  },
  'pickup': function (value) {
    if (value === '') { return 'Choose a pickup date.'; }
    if (value < todayString()) { return 'Pickup date cannot be in the past. Choose today or a later date.'; }
    return '';
  },
  'request-type': function (value) {
    return value === '' ? 'Choose a request type.' : '';
  },
  'details': function (value) {
    const text = value.trim();
    if (text === '') { return 'Tell us what you would like. Try adding items from your saved list.'; }
    if (text.length < 5) { return 'Add a little more detail (at least 5 characters).'; }
    if (text.length > 500) { return 'Keep item details to 500 characters or fewer. You have ' + text.length + '.'; }
    return '';
  },
  'allergies': function (value) {
    return value.trim().length > 300 ? 'Allergy notes must be 300 characters or fewer.' : '';
  }
};

function showError(field, message) {
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', 'true');
}

function clearError(field) {
  document.getElementById(field.id + '-error').textContent = '';
  field.removeAttribute('aria-invalid');
}

// Checks one field. Shows or clears its message. Returns true when the field is valid.
function validateField(field) {
  const message = FIELD_RULES[field.id](field.value);
  if (message) {
    showError(field, message);
    return false;
  }
  clearError(field);
  return true;
}

// Checks every field. Returns the invalid fields so the first one can be focused.
function validateForm(form) {
  const invalid = [];
  Object.keys(FIELD_RULES).forEach(function (id) {
    const field = form.elements[id];
    if (!validateField(field)) {
      invalid.push(field);
    }
  });
  return invalid;
}

function showStatus(message, kind) {
  const status = document.getElementById('form-status');
  status.hidden = false;
  status.textContent = message;
  status.className = 'form-status ' + kind;
}

function hideStatus() {
  const status = document.getElementById('form-status');
  status.hidden = true;
  status.textContent = '';
}

// Fill name and email from the last successful send.
function loadContactDetails(form) {
  const saved = readStorage(STORAGE_KEYS.contact, null);
  const note = document.getElementById('welcome-note');
  const forget = document.getElementById('forget-details');
  if (!saved || !saved.name) {
    note.hidden = true;
    forget.hidden = true;
    return;
  }
  if (form.elements['name'].value === '') { form.elements['name'].value = saved.name; }
  if (form.elements['email'].value === '' && saved.email) { form.elements['email'].value = saved.email; }
  note.textContent = 'Welcome back, ' + saved.name + '. We filled in your name and email.';
  note.hidden = false;
  forget.hidden = false;
}

function saveContactDetails(name, email) {
  writeStorage(STORAGE_KEYS.contact, { name: name, email: email });
}

function forgetContactDetails(form) {
  removeStorage(STORAGE_KEYS.contact);
  form.elements['name'].value = '';
  form.elements['email'].value = '';
  clearError(form.elements['name']);
  clearError(form.elements['email']);
  document.getElementById('welcome-note').hidden = true;
  document.getElementById('forget-details').hidden = true;
  showStatus('Your saved name and email were removed from this device.', 'success');
}

// Turns the saved list into one line of text, like "Saved items: Signature Loaf ($10), Butter Croissant ($4)".
function buildSavedLine() {
  const names = getSavedItems().map(function (item) {
    return item.name + ' (' + item.priceLabel + ')';
  });
  return names.length ? 'Saved items: ' + names.join(', ') : '';
}

// Puts the saved list into the Item details box without erasing what the visitor already typed.
function addSavedToRequest(form) {
  const line = buildSavedLine();
  if (!line) {
    return;
  }
  const details = form.elements['details'];
  const existing = details.value.replace(/^Saved items:.*$/m, '').trim();
  details.value = existing ? existing + '\n' + line : line;

  if (form.elements['request-type'].value === '') {
    form.elements['request-type'].value = 'pre-order';
    clearError(form.elements['request-type']);
  }
  clearError(details);
  showStatus('Added ' + state.favorites.length + ' saved item' + (state.favorites.length === 1 ? '' : 's') + ' to your request. Review it, then send.', 'success');
}

function handleSubmit(event, form) {
  // Stop the browser from submitting until every field passes.
  event.preventDefault();

  const invalid = validateForm(form);
  if (invalid.length > 0) {
    showStatus('Please fix ' + invalid.length + ' field' + (invalid.length === 1 ? '' : 's') + ' marked above, then send again. Everything else you typed is still here.', 'error');
    invalid[0].focus();
    return;
  }

  const name = form.elements['name'].value.trim();
  const email = form.elements['email'].value.trim();
  const typeSelect = form.elements['request-type'];
  const typeText = typeSelect.options[typeSelect.selectedIndex].text.toLowerCase();
  const pickupText = prettyDate(form.elements['pickup'].value);

  saveContactDetails(name, email);

  // Clear the request fields but keep name and email for next time.
  ['pickup', 'request-type', 'details', 'allergies'].forEach(function (id) {
    form.elements[id].value = '';
    clearError(form.elements[id]);
  });
  loadContactDetails(form);

  const status = document.getElementById('form-status');
  showStatus('Thanks, ' + name + '! Your ' + typeText + ' for ' + pickupText + ' is ready, and we will reply to ' + email + '. This practice site does not send real messages.', 'success');
  status.focus();
}

function initContactPage() {
  const form = document.getElementById('request-form');

  // With JavaScript on, our messages replace the browser's pop-up bubbles.
  form.noValidate = true;
  form.elements['pickup'].min = todayString();

  state.favorites = loadFavorites();
  renderSavedList(false);
  updateSavedControls();
  loadContactDetails(form);

  form.addEventListener('submit', function (event) { handleSubmit(event, form); });

  // Fix mistakes as you type: a field that shows an error is checked again on every keystroke.
  // Text boxes are NOT checked when they lose focus. A message appearing at that moment moves the
  // Send button down and the click is lost, so errors appear on submit instead.
  Object.keys(FIELD_RULES).forEach(function (id) {
    const field = form.elements[id];
    field.addEventListener('input', function () {
      if (field.hasAttribute('aria-invalid')) { validateField(field); }
    });
    // Drop-downs and date pickers have no typing, so check them as soon as a choice is made.
    if (field.tagName === 'SELECT' || field.type === 'date') {
      field.addEventListener('change', function () { validateField(field); });
    }
  });

  document.getElementById('add-saved').addEventListener('click', function () { addSavedToRequest(form); });
  document.getElementById('forget-details').addEventListener('click', function () { forgetContactDetails(form); });

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEYS.favorites) {
      state.favorites = loadFavorites();
      renderSavedList(false);
      updateSavedControls();
    }
  });
}

/* ============================================================
   5. START-UP
   ============================================================ */

// Each page only runs the code it needs.
function init() {
  if (document.getElementById('menu-list')) {
    initProductsPage();
  }
  if (document.getElementById('request-form')) {
    initContactPage();
  }
}

init();
