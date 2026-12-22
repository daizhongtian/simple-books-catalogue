function showWarning() {
  const warning = document.querySelector('#storage-warning');
  warning.textContent = 'Browser storage is unavailable. Changes may be lost when you reload.';
  warning.hidden = false;
}

export function loadFavorites() {
  try {
    const books = JSON.parse(localStorage.getItem('library-favorites') || '[]');
    if (Array.isArray(books)) {
      return books.filter(book => book?.key && book.title);
    }
  } catch {
    showWarning();
  }
  return [];
}

export function saveFavorites(books) {
  try {
    localStorage.setItem('library-favorites', JSON.stringify(books));
  } catch {
    showWarning();
  }
}

export function setupTheme() {
  const button = document.querySelector('#theme');

  function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    const label = dark ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-label', label);
    button.querySelector('span').textContent = label;
  }

  try {
    setTheme(localStorage.getItem('library-theme') === 'dark');
  } catch {
    showWarning();
  }

  button.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    setTheme(dark);
    try {
      localStorage.setItem('library-theme', dark ? 'dark' : 'light');
    } catch {
      showWarning();
    }
  });
}
