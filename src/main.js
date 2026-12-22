import styles from './catalogue.css?inline';
import { searchBooks } from './api.js';
import { createCard, setHeart } from './books.js';
import { loadFavorites, saveFavorites, loadTheme, saveTheme } from './storage.js';

// Keep the styles in the JS bundle so the build doesn't need a separate CSS file.
const style = document.createElement('style');
style.textContent = styles;
document.head.append(style);

const form = document.querySelector('form');
const query = document.querySelector('#query');
const author = document.querySelector('#author');
const theme = document.querySelector('#theme');
const status = document.querySelector('#status');
const grid = document.querySelector('#books');
const savedBooks = document.querySelector('#saved-books');
const searchCache = new Map();

let books = [];
let featuredBooks = [];
let favorites = loadFavorites();
let timer;
let request;

function isFavorite(book) {
  return favorites.some(item => item.key === book.key);
}

function showFavorites() {
  savedBooks.replaceChildren();
  for (const book of favorites) {
    savedBooks.append(createCard(book, true, toggleFavorite));
  }
  const count = favorites.length;
  document.querySelector('#count').textContent = count === 1 ? '1 book saved' : `${count} books saved`;
  document.querySelector('#mobile-count').textContent = count;
  document.querySelector('#empty-favorites').hidden = count > 0;
}

function toggleFavorite(book) {
  const saved = isFavorite(book);
  if (saved) {
    favorites = favorites.filter(item => item.key !== book.key);
  } else {
    favorites.push(book);
  }
  saveFavorites(favorites);
  showFavorites();

  // Update just the heart so the book cover and keyboard focus stay in place.
  for (const button of grid.querySelectorAll('.heart')) {
    if (button.dataset.key === book.key) {
      setHeart(button, !saved);
    }
  }
}

function showBooks() {
  grid.replaceChildren();
  if (!books.length) return;

  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  for (const book of books) {
    if (!author.value || book.author_name?.includes(author.value)) {
      const firstRow = grid.childElementCount < columns;
      grid.append(createCard(book, isFavorite(book), toggleFavorite, firstRow));
    }
  }
}

function setResults(results, message = '') {
  books = results;
  status.textContent = message;
  const names = new Set(books.flatMap(book => book.author_name || []));
  author.replaceChildren(new Option('All authors', ''));
  for (const name of [...names].sort()) {
    author.add(new Option(name, name));
  }
  author.disabled = !names.size;
  showBooks();
}

function showLoading(message) {
  setResults([], message || 'Loading...');
  for (let i = 0; i < 10; i++) {
    const placeholder = document.createElement('div');
    placeholder.className = 'placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    grid.append(placeholder);
  }
}

function cacheResults(text, results) {
  // Reinsert a refreshed search at the end so we drop the oldest one first.
  searchCache.delete(text);
  if (results.length) searchCache.set(text, results);
  if (searchCache.size > 10) {
    const oldest = searchCache.keys().next().value;
    searchCache.delete(oldest);
  }
}

async function search(firstVisit = false) {
  clearTimeout(timer);
  request?.abort();
  const text = query.value.trim();
  const hint = !text && !firstVisit ? 'Enter a query' : '';
  if (!text && featuredBooks.length) {
    setResults(featuredBooks, hint);
    return;
  }

  // Keep the cards visible when Find refreshes the same search.
  if (books === searchCache.get(text)) {
    status.textContent = 'Loading...';
  } else {
    showLoading(hint);
  }

  const controller = new AbortController();
  request = controller;
  const timeout = setTimeout(() => controller.abort('timeout'), 15000);
  try {
    const results = await searchBooks(text, controller.signal);
    if (controller.signal.aborted) return;
    if (text) cacheResults(text, results);
    else featuredBooks = results;
    setResults(results, results.length ? hint : 'Nothing found. Try a different title or author.');
  } catch {
    // Ignore cancellations when a newer search takes over.
    if (!controller.signal.aborted || controller.signal.reason === 'timeout') {
      setResults([], 'Network error. Check your connection and try again.');
    }
  } finally {
    clearTimeout(timeout);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  search();
});

query.addEventListener('input', () => {
  clearTimeout(timer);
  request?.abort();
  const text = query.value.trim();
  if (!text) {
    search();
  } else if (searchCache.has(text)) {
    setResults(searchCache.get(text));
  } else {
    timer = setTimeout(search, 400);
  }
});

author.addEventListener('change', showBooks);
theme.checked = loadTheme();
document.body.classList.toggle('dark', theme.checked);
theme.addEventListener('change', () => {
  document.body.classList.toggle('dark', theme.checked);
  saveTheme(theme.checked);
});

showFavorites();
search(true);
