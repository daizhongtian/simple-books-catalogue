// The books in the example, in the same order as the two rows.
const featured = [
  'OL468431W', 'OL66554W', 'OL3140822W', 'OL3335245W', 'OL27482W',
  'OL103123W', 'OL64365W', 'OL27448W', 'OL1095427W', 'OL21177W',
].map(id => '/works/' + id);

export async function searchBooks(query, signal) {
  const params = new URLSearchParams({
    q: query || `key:(${featured.join(' OR ')})`,
    fields: 'key,title,author_name,first_publish_year,cover_i',
    limit: 30,
  });

  const response = await fetch(`https://openlibrary.org/search.json?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Open Library returned ${response.status}`);
  }

  const data = await response.json();
  const books = data.docs.filter(book => book.key && book.title);
  if (!query) {
    books.sort((a, b) => featured.indexOf(a.key) - featured.indexOf(b.key));
  }
  return books;
}
