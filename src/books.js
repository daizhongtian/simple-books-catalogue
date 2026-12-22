const template = document.querySelector('#book-template');

export function setHeart(button, saved) {
  const action = saved ? 'Remove from Favorites' : 'Add to Favorites';
  button.title = action;
  button.setAttribute('aria-label', `${action}: ${button.dataset.title}`);
  button.classList.toggle('saved', saved);
}

export function createCard(book, saved, onToggle, firstRow = false) {
  const card = template.content.querySelector('article').cloneNode(true);
  const cover = card.querySelector('.cover');
  if (book.cover_i) {
    const image = new Image();
    image.alt = '';
    image.loading = firstRow ? 'eager' : 'lazy';
    if (firstRow) image.fetchPriority = 'high';
    image.decoding = 'async';
    const url = `https://covers.openlibrary.org/b/id/${book.cover_i}`;
    // A thumbnail can still be available when the original fails.
    function tryThumbnail() {
      if (image.src === url + '.jpg') {
        image.src = url + '-M.jpg';
      } else {
        cover.textContent = 'No cover';
      }
    }
    image.onerror = tryThumbnail;
    image.onload = () => {
      if (image.naturalWidth <= 1) tryThumbnail();
    };
    image.src = url + '.jpg';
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
