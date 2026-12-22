export async function searchBooks(query, signal) {
  const params = new URLSearchParams({
    q: query,
    fields: 'key,title,author_name,first_publish_year,cover_i',
    limit: 30,
  });

  const response = await fetch(`https://openlibrary.org/search.json?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Open Library returned ${response.status}`);
  }

  const data = await response.json();
  return data.docs.filter(book => book.key && book.title);
}
