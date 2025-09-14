import type { ParsedEvolution } from '../api/pokeapi';

type Props = {
  chain: ParsedEvolution | null;
};

export default function EvolutionList({ chain }: Props) {
  if (!chain || chain.length === 0) {
    return (
      <section className="evolution">
        <h3>Evolution</h3>
        <p>No evolution data.</p>
      </section>
    );
  }

  return (
    <section className="evolution">
      <h3>Evolution</h3>
      <ol className="evolution-chain">
        {chain.map((name) => (
          <li key={name} className="evolution-node">
            <span className="pill">{name}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
