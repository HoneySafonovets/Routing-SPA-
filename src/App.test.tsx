import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { fetchCharacters } from './api/characters';
import { App } from './App';

vi.mock('./api/characters');

function renderHome() {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('navigates between pages and disables buttons at the boundaries', async () => {
    const first = { info: { count: 2, pages: 2, prev: null, next: '?page=2' }, results: [] };
    vi.mocked(fetchCharacters)
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce({
        info: { count: 2, pages: 2, prev: '?page=1', next: null },
        results: [],
      })
      .mockResolvedValueOnce(first);
    renderHome();
    expect(await screen.findByText('Previous')).toBeDisabled();
    fireEvent.click(screen.getByText('Next'));
    expect(fetchCharacters).toHaveBeenLastCalledWith(2);
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeDisabled();
    fireEvent.click(screen.getByText('Previous'));
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('loads the first page of characters', async () => {
    vi.mocked(fetchCharacters).mockResolvedValueOnce({
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick Sanchez', species: 'Human', status: 'Alive', image: '' }],
    });
    renderHome();
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(fetchCharacters).toHaveBeenCalledWith(1);
    expect(await screen.findByText(/Rick Sanchez/u)).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows an error when loading fails', async () => {
    vi.mocked(fetchCharacters).mockRejectedValueOnce(new Error('Offline'));
    renderHome();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load characters');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
