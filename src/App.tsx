import { useEffect, useState } from 'react';
import './App.css';
import SearchBar from './components/SearchBar';
import PokemonCard from './components/PokemonCard';
import EvolutionList from './components/EvolutionList';
import PokeballDecor from './components/PokeballDecor';
import {
  getEvolutionChainByUrl,
  getPokemon,
  getSpecies,
  parseEvolutionChain,
  findFirstPokemonNameByPartial,
} from './api/pokeapi';
import type { Pokemon } from './api/pokeapi';

export default function App() {
  const [query, setQuery] = useState('pikachu');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [evolution, setEvolution] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        // Allow partial searches: find the first matching name if needed
        const resolvedName = await (async () => {
          try {
            // If query already matches an exact Pokémon, this will succeed
            const exact = await getPokemon(query);
            return exact.name;
          } catch {
            const byPartial = await findFirstPokemonNameByPartial(query);
            if (!byPartial) throw new Error('No Pokémon found');
            return byPartial;
          }
        })();
        const p = await getPokemon(resolvedName);
        if (cancelled) return;
        setPokemon(p);
        const species = await getSpecies(p.id);
        if (cancelled) return;
        const evo = await getEvolutionChainByUrl(species.evolution_chain.url);
        if (cancelled) return;
        setEvolution(parseEvolutionChain(evo));
      } catch (e: unknown) {
        if (!cancelled) {
          const message =
            e instanceof Error ? e.message : 'Failed to load Pokémon';
          setError(message);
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
          <PokeballDecor />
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
