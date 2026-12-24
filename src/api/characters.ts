import type { CharactersResponse } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export async function fetchCharacters(page: number): Promise<CharactersResponse> {
  const response = await fetch(`${BASE_URL}?page=${page}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch characters: HTTP ${response.status}`);
  }

  return response.json();
}
