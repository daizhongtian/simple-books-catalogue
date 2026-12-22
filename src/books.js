const template = document.querySelector('#book-template');

export function setHeart(button, saved) {
  const action = saved ? 'Remove from Favorites' : 'Add to Favorites';
  button.title = action;
  button.setAttribute('aria-label', `${action}: ${button.dataset.title}`);
  button.classList.toggle('saved', saved);
}

export function createCard(book, saved, onToggle) {
  const card = template.content.querySelector('article').cloneNode(true);
  const cover = card.querySelector('.cover');
  if (book.cover_i) {
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    const url = `https://covers.openlibrary.org/b/id/${book.cover_i}`;
    // Request small covers first. Use the original if a thumbnail is missing.
    image.addEventListener('error', () => {
      if (image.srcset) {
        image.removeAttribute('srcset');
      } else {
        cover.textContent = 'No cover';
      }
    });
    image.addEventListener('load', () => {
      // Open Library sometimes returns a single blank pixel for a missing image.
      if (image.naturalWidth <= 1) cover.textContent = 'No cover';
    });
    image.srcset = `${url}-M.jpg 1x, ${url}-L.jpg 2x`;
    image.src = `${url}.jpg`;
    cover.replaceChildren(image);
  }

  const title = card.querySelector('h3');
  title.textContent = book.title;
  title.title = book.title;

  const authors = card.querySelector('.authors');
  authors.textContent = book.author_name?.join(', ') || 'Unknown author';
  authors.title = authors.textContent;
  card.querySelector('.year').textContent = book.first_publish_year ?? 'Year unknown';

  const button = card.querySelector('button');
  button.dataset.key = book.key;
  button.dataset.title = book.title;
  setHeart(button, saved);
  button.addEventListener('click', () => onToggle(book));
  return card;
}
