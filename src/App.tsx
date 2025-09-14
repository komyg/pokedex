import { useEffect, useState } from 'react';
import './App.css';
import SearchBar from './components/SearchBar';
import PokemonCard from './components/PokemonCard';
import EvolutionList from './components/EvolutionList';
import {
  getEvolutionChainByUrl,
  getPokemon,
  getSpecies,
  parseEvolutionChain,
} from './api/pokeapi';

export default function App() {
  const [query, setQuery] = useState('pikachu');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pokemon, setPokemon] = useState<any | null>(null);
  const [evolution, setEvolution] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const p = await getPokemon(query);
        if (cancelled) return;
        setPokemon(p);
        const species = await getSpecies(p.id);
        if (cancelled) return;
        const evo = await getEvolutionChainByUrl(species.evolution_chain.url);
        if (cancelled) return;
        setEvolution(parseEvolutionChain(evo));
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message ?? 'Failed to load Pokémon');
          setPokemon(null);
          setEvolution(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pokédex</h1>
      </header>
      <main className="app-main">
        <div className="pokedex">
          <SearchBar onSearch={setQuery} isLoading={isLoading} />
          {error && <p className="error center">{error}</p>}
          {!error && pokemon && (
            <>
              <PokemonCard pokemon={pokemon} />
              <EvolutionList chain={evolution} />
            </>
          )}
        </div>
      </main>
      <footer className="app-footer">
        <p>
          Data from{' '}
          <a href="https://pokeapi.co/docs/v2" target="_blank" rel="noreferrer">
            PokéAPI
          </a>
        </p>
      </footer>
    </div>
  );
}
