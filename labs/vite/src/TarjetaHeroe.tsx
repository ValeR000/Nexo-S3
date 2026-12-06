import type { Heroe } from "../../../packages/dominio/tipos";

export function TarjetaHeroe({ heroe, onReclutar }: { heroe: Heroe; onReclutar: (heroe: Heroe) => void }) {
  const estadisticas: [string, number][] = [
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ];
  return <article>
    <h2>{heroe.nombre}</h2>
    <p>{heroe.rol} · {heroe.coste} créditos</p>
    <ul>
      {estadisticas.map(([etiqueta, valor]) => <li key={etiqueta}>{etiqueta}: {valor}</li>)}
    </ul>
    <button onClick={() => onReclutar(heroe)}>Reclutar</button>
  </article>;
}
