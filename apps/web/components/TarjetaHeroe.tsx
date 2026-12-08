import type { Heroe } from "@dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { Estadisticas } from "./Estadisticas";
import { Retrato } from "./Retrato";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  // Si llega, la tarjeta muestra «Reclutar» (o «Retirar» si ya está en el equipo). En el catálogo no llega.
  onAlternar?: (heroe: Heroe) => void;
  // true cuando el equipo ya tiene 4 héroes y este no está en él.
  bloqueada?: boolean;
  // Paso 25: true en la primera tarjeta visible, cuyo retrato suele ser el LCP (Retrato lo precarga).
  prioridad?: boolean;
};

// Tarjeta de un héroe (pasos 2 y 15, conectada a los datos en el paso 17). Recibe los datos por props;
// no hace peticiones. El nombre enlaza al expediente con EnlaceHeroe.
// Paso 36: los estilos definitivos van en TarjetaHeroe.module.css; por ahora solo la disposición mínima.
export function TarjetaHeroe({ heroe, seleccionada = false, onAlternar, bloqueada = false, prioridad = false }: Props) {
  return (
    <article
      aria-label={`Ficha de ${heroe.nombre}`}
      style={{
        display: "flex",
        gap: "1rem",
        padding: "0.75rem",
        border: seleccionada ? "2px solid currentColor" : "1px solid #8a8a8a",
        borderRadius: 8,
      }}
    >
      <Retrato heroe={heroe} prioridad={prioridad} />
      <div>
        <h3>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <Estadisticas heroe={heroe} />
        {onAlternar && (
          <button type="button" disabled={!seleccionada && bloqueada} onClick={() => onAlternar(heroe)}>
            {seleccionada ? "Retirar" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
