// Lightweight PokeAPI client with in-memory caching
// Docs: https://pokeapi.co/docs/v2

type CacheEntry<T> = {
  value: T;
  timestampMs: number;
};

const cache = new Map<string, CacheEntry<unknown>>();
const ONE_HOUR_MS = 60 * 60 * 1000;

async function cachedFetch<T>(url: string): Promise<T> {
  const cached = cache.get(url) as CacheEntry<T> | undefined;
  if (cached && Date.now() - cached.timestampMs < ONE_HOUR_MS) {
    return cached.value;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as T;
  cache.set(url, { value: data, timestampMs: Date.now() });
  return data;
}

export type NamedAPIResource = { name: string; url: string };

export type PokemonAbility = {
  ability: NamedAPIResource;
  is_hidden: boolean;
  slot: number;
};

export type PokemonType = {
  slot: number;
  type: NamedAPIResource;
};

export type Pokemon = {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      [k: string]: {
        front_default?: string | null;
      };
    };
  };
  abilities: PokemonAbility[];
  types: PokemonType[];
};

export type PokemonSpecies = {
  id: number;
  name: string;
  evolution_chain: { url: string };
  flavor_text_entries?: Array<{
    flavor_text: string;
    language: NamedAPIResource;
    version: NamedAPIResource;
  }>;
};

export type Ability = {
  id: number;
  name: string;
  effect_entries: Array<{
    effect: string;
    short_effect: string;
    language: NamedAPIResource;
  }>;
};

export type EvolutionChain = {
  id: number;
  chain: EvolutionNode;
};

export type EvolutionNode = {
  species: NamedAPIResource;
  evolves_to: EvolutionNode[];
};

const API_BASE = 'https://pokeapi.co/api/v2';

export async function getPokemon(nameOrId: string | number): Promise<Pokemon> {
  const url = `${API_BASE}/pokemon/${String(nameOrId).toLowerCase()}`;
  return cachedFetch<Pokemon>(url);
}

export async function getSpecies(
  idOrName: string | number
): Promise<PokemonSpecies> {
  const url = `${API_BASE}/pokemon-species/${String(idOrName).toLowerCase()}`;
  return cachedFetch<PokemonSpecies>(url);
}

export async function getEvolutionChainByUrl(
  url: string
): Promise<EvolutionChain> {
  return cachedFetch<EvolutionChain>(url);
}

export async function getAbility(nameOrId: string | number): Promise<Ability> {
  const url = `${API_BASE}/ability/${String(nameOrId).toLowerCase()}`;
  return cachedFetch<Ability>(url);
}

export type ParsedEvolution = string[];

export function parseEvolutionChain(chain: EvolutionChain): ParsedEvolution {
  const result: string[] = [];
  function dfs(node: EvolutionNode) {
    result.push(node.species.name);
    if (node.evolves_to) {
      for (const child of node.evolves_to) dfs(child);
    }
  }
  dfs(chain.chain);
  return result;
}

// Fetch and cache the full list of Pokémon names, then search for the first
// match that includes the query (case-insensitive). Prefer names that start
// with the query; fall back to the first alphabetical include match.
export async function findFirstPokemonNameByPartial(
  query: string
): Promise<string | null> {
  const listUrl = `${API_BASE}/pokemon?limit=2000&offset=0`;
  type ListResponse = { results: NamedAPIResource[] };
  const data = await cachedFetch<ListResponse>(listUrl);
  const q = query.toLowerCase();
  const candidates = data.results
    .map((r) => r.name)
    .filter((name) => name.toLowerCase().includes(q));

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const aStarts = a.startsWith(q) ? 0 : 1;
    const bStarts = b.startsWith(q) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return a.localeCompare(b);
  });
  return candidates[0];
}
