import type { Heroe } from "@dominio/tipos";

type Props = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
};

// Ficha de un héroe (antes TarjetaHeroe). Usa los tokens de packages/estilos; con :focus-within
// el borde cambia al color de foco cuando su botón tiene el foco.
export function Tarjeta({ heroe, onReclutar }: Props) {
  const estadisticas: [string, number][] = [
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ];
  return (
    <article className="tarjeta" aria-label={"Ficha de " + heroe.nombre}>
      <h3>{heroe.nombre}</h3>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <ul>
        {estadisticas.map(([etiqueta, valor]) => (
          <li key={etiqueta}>
            {etiqueta}: {valor}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onReclutar(heroe)}>
        Reclutar
      </button>
    </article>
  );
}
