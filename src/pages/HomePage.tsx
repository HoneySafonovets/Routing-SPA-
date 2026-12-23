import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { SearchBar } from '../components/SearchBar';
import { fetchCharacters } from '../api/characters';
import type { CharactersResponse } from '../types/character';

export function HomePage() {
  const { name = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  useEffect(() => {
    if (searchParams.get('page') === String(page)) return;

    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    setSearchParams(params, { replace: true });
  }, [page, searchParams, setSearchParams]);

  function changePage(nextPage: number) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params);
  }

  return (
    <>
      <h1>Character Catalog</h1>
      <SearchBar key={name} initialSearch={name} />
      <CharacterList key={page} page={page} onPageChange={changePage} />
    </>
  );
}

interface CharacterListProps {
  page: number;
  onPageChange: (page: number) => void;
}

function CharacterList({ page, onPageChange }: CharacterListProps) {
  const [data, setData] = useState<CharactersResponse | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let ignore = false;

    fetchCharacters(page)
      .then((response) => {
        if (!ignore) setData(response);
      })
      .catch(() => {
        if (!ignore) setHasError(true);
      });

    return () => {
      ignore = true;
    };
  }, [page]);

  if (hasError) return <p role="alert">Could not load characters. Please try again later.</p>;
  if (!data) return <output>Loading characters…</output>;

  const { results, info } = data;

  return (
    <>
      <ul>
        {results.map((character) => (
          <li key={character.id}>
            {character.name} — {character.species} ({character.status})
          </li>
        ))}
      </ul>
      <nav aria-label="Pagination">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <span>
          {' '}
          Page {page} of {info.pages}{' '}
        </span>
        <button type="button" disabled={page >= info.pages} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </nav>
    </>
  );
}
