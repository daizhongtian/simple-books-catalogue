const warning = document.querySelector('#storage-warning');

export function loadFavorites() {
  try {
    const books = JSON.parse(localStorage.getItem('library-favorites') || '[]');
    if (Array.isArray(books)) {
      return books.filter(book => book?.key && book.title);
    }
  } catch {
    warning.hidden = false;
  }
  return [];
}

export function saveFavorites(books) {
  try {
    localStorage.setItem('library-favorites', JSON.stringify(books));
  } catch {
    warning.hidden = false;
  }
}

export function loadTheme() {
  try {
    return localStorage.getItem('library-theme') === 'dark';
  } catch {
    warning.hidden = false;
    return false;
  }
}

export function saveTheme(dark) {
  try {
    localStorage.setItem('library-theme', dark ? 'dark' : 'light');
  } catch {
    warning.hidden = false;
  }
}
