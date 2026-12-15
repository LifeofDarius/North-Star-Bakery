// Product catalog and validation rules are separate data structures.
const products = { bread: 'Breads', pastry: 'Pastries and cookies', cake: 'Cakes' };
const rules = {
  name: value => value ? '' : 'Please enter your name.',
  email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Please enter a valid email address.',
  request: value => value ? '' : 'Please choose a request type.',
  details: value => value.length >= 10 ? '' : 'Please enter at least 10 characters.'
};
function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The page remains usable when storage is unavailable. */ }
}
function setupFavorites() {
  const list = document.querySelector('#favorite-list');
  if (!list) return;
  const buttons = document.querySelectorAll('[data-favorite]');
  const saved = readStorage('northStarFavorites', []);
  let favorites = Array.isArray(saved) ? saved.filter(id => Object.hasOwn(products, id)) : [];
  function renderFavorites() {
    list.replaceChildren();
    for (const id of favorites) {
      const item = document.createElement('li');
      item.textContent = products[id];
      list.append(item);
    }
    if (!favorites.length) {
      const item = document.createElement('li');
      item.textContent = 'No favorites saved yet.';
      list.append(item);
    }
    document.querySelector('#favorite-count').textContent = favorites.length;
    buttons.forEach(button => {
      const active = favorites.includes(button.dataset.favorite);
      button.textContent = active ? 'Remove from favorites' : 'Add to favorites';
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function toggleFavorite(id) {
    favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    saveStorage('northStarFavorites', favorites);
    renderFavorites();
  }
  buttons.forEach(button => button.addEventListener('click', () => toggleFavorite(button.dataset.favorite)));
  renderFavorites();
}
function setupForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;
  form.noValidate = true;
  const name = document.querySelector('#name');
  const remember = document.querySelector('#remember-name');
  const status = document.querySelector('#form-status');
  const savedName = readStorage('northStarName', '');
  if (typeof savedName === 'string' && savedName) { name.value = savedName; remember.checked = true; }
  function rememberName() { saveStorage('northStarName', remember.checked ? name.value.trim() : ''); }
  remember.addEventListener('change', rememberName);
  name.addEventListener('input', rememberName);
  function validateField(id) {
    const field = document.getElementById(id);
    const error = rules[id](field.value.trim());
    document.getElementById(id + '-error').textContent = error;
    field.setAttribute('aria-invalid', String(Boolean(error)));
    return !error;
  }
  Object.keys(rules).forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      if (document.getElementById(id).hasAttribute('aria-invalid')) validateField(id);
      status.textContent = '';
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = Object.keys(rules).filter(id => !validateField(id));
    if (invalid.length) {
      status.textContent = 'Please correct the highlighted fields.';
      document.getElementById(invalid[0]).focus();
      return;
    }
    rememberName();
    status.textContent = 'Your request passed validation. This practice form does not send a request.';
  });
}
setupFavorites();
setupForm();
