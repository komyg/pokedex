import { useState, type FormEvent } from 'react';

type Props = {
  onSearch: (query: string) => void;
  isLoading: boolean;
};

export default function SearchBar({ onSearch, isLoading }: Props) {
  const [query, setQuery] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearch(trimmed);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <input
        aria-label="Search Pokémon by name or ID"
        type="search"
        placeholder="Search Pokémon..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}
