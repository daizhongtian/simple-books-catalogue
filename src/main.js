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
  for (const book of books) {
    if (!author.value || book.author_name?.includes(author.value)) {
      grid.append(createCard(book, isFavorite(book), toggleFavorite));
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

async function search(firstVisit = false) {
  clearTimeout(timer);
  request?.abort();
  const text = query.value.trim();
  const hint = !text && !firstVisit ? 'Enter a query' : '';
  if (!text && featuredBooks.length) {
    setResults(featuredBooks, hint);
    return;
  }

  setResults([], hint || 'Loading...');
  const controller = new AbortController();
  request = controller;
  const timeout = setTimeout(() => controller.abort('timeout'), 15000);
  try {
    const results = await searchBooks(text, controller.signal);
    if (controller.signal.aborted) return;
    if (!text) featuredBooks = results;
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
  if (query.value.trim()) {
    timer = setTimeout(search, 600);
  } else {
    search();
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
