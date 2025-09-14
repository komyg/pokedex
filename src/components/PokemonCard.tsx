import { useEffect, useMemo, useState } from 'react';
import type { Pokemon, PokemonAbility } from '../api/pokeapi';
import { getAbility } from '../api/pokeapi';

type Props = {
  pokemon: Pokemon;
};

type AbilityInfo = {
  name: string;
  shortEffect: string;
};

export default function PokemonCard({ pokemon }: Props) {
  const [abilityInfos, setAbilityInfos] = useState<AbilityInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const displayedSprite = useMemo(() => {
    const other = pokemon.sprites.other as any;
    const official = other?.['official-artwork']?.front_default;
    return official || pokemon.sprites.front_default || '';
  }, [pokemon]);

  useEffect(() => {
    let cancelled = false;
    async function loadAbilities() {
      try {
        const abilities = await Promise.all(
          pokemon.abilities.map(async (a: PokemonAbility) => {
            const data = await getAbility(a.ability.name);
            const en = data.effect_entries.find(
              (e) => e.language.name === 'en'
            );
            return {
              name: a.ability.name,
              shortEffect: en?.short_effect ?? 'No description available.',
            } as AbilityInfo;
          })
        );
        if (!cancelled) setAbilityInfos(abilities);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'Failed to load abilities');
      }
    }
    setAbilityInfos(null);
    setError(null);
    loadAbilities();
    return () => {
      cancelled = true;
    };
  }, [pokemon]);

  return (
    <section className="pokedex-card" aria-live="polite">
      <div className="pokedex-top">
        <div className="status-strip" />
      </div>
      <div className="pokedex-body">
        <div className="screen">
          {displayedSprite ? (
            <img src={displayedSprite} alt={pokemon.name} loading="eager" />
          ) : (
            <div className="placeholder" aria-label="No sprite available" />
          )}
        </div>
        <div className="info">
          <h2 className="name">
            {capitalize(pokemon.name)} <span className="id">#{pokemon.id}</span>
          </h2>
          <div className="types">
            {pokemon.types
              .sort((a, b) => a.slot - b.slot)
              .map((t) => (
                <span
                  className={`type pill type-${t.type.name}`}
                  key={t.type.name}
                >
                  {t.type.name}
                </span>
              ))}
          </div>
          <div className="abilities">
            <h3>Abilities</h3>
            {error && <p className="error">{error}</p>}
            {!error && !abilityInfos && <p>Loading abilities…</p>}
            {!error &&
              abilityInfos &&
              abilityInfos.map((a) => (
                <div className="ability" key={a.name}>
                  <span className="pill ability-name">{a.name}</span>
                  <p className="ability-desc">{a.shortEffect}</p>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
