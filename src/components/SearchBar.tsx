import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router';

export function SearchBar({ initialSearch = '' }: { initialSearch?: string }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState(initialSearch);

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.currentTarget.value);
  }

  function clearSearch() {
    setSearch('');
    void navigate('/?page=1');
  }

  function handleSearchSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (!query) return clearSearch();

    setSearch(query);
    void navigate(`/search/${encodeURIComponent(query)}?page=1`);
  }

  return (
    <form onSubmit={handleSearchSubmit}>
      <input
        type="search"
        aria-label="Character name"
        value={search}
        onChange={handleSearchChange}
      />
      <button type="submit">Search</button>
      <button type="button" onClick={clearSearch}>
        Clear
      </button>
    </form>
  );
}
