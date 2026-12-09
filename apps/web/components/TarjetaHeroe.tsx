import type { Heroe } from "@dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { Estadisticas } from "./Estadisticas";
import { Retrato } from "./Retrato";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  // Si llega, la tarjeta muestra el botón «Reclutar», que alterna: aria-pressed dice si el héroe ya está en el
  // equipo y otro clic lo retira. En el catálogo no llega.
  onAlternar?: (heroe: Heroe) => void;
  // true cuando el equipo ya tiene 4 héroes y este no está en él.
  bloqueada?: boolean;
  // Paso 25: true en la primera tarjeta visible, cuyo retrato suele ser el LCP (Retrato lo precarga).
  prioridad?: boolean;
};

// Tarjeta de un héroe (pasos 2 y 15, conectada a los datos en el paso 17). Recibe los datos por props;
// no hace peticiones. El nombre enlaza al expediente con EnlaceHeroe.
// Paso 36: estilos en TarjetaHeroe.module.css, solo con tokens; «Reclutar» usa la clase global boton-primario.
export function TarjetaHeroe({ heroe, seleccionada = false, onAlternar, bloqueada = false, prioridad = false }: Props) {
  return (
    <article
      aria-label={`Ficha de ${heroe.nombre}`}
      className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
    >
      <div className={styles.cuerpo}>
        <Retrato heroe={heroe} prioridad={prioridad} />
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <Estadisticas heroe={heroe} />
        {onAlternar && (
          // Botón de alternancia: el nombre accesible es siempre «Reclutar» y aria-pressed anuncia el estado
          // («Reclutar, botón, presionado»). Antes el texto cambiaba a «Retirar»: quien buscaba los botones
          // «Reclutar» de la lista (un lector de pantalla o la prueba de recorrido) veía cómo se desplazaban
          // tras cada clic. Retirar con su propio nombre sigue en los puestos del escuadrón (PuestosEscuadron).
          <button
            type="button"
            className="boton-primario"
            aria-pressed={seleccionada}
            disabled={!seleccionada && bloqueada}
            onClick={() => onAlternar(heroe)}
          >
            {seleccionada && <span aria-hidden="true">✓ </span>}
            Reclutar
          </button>
        )}
      </div>
    </article>
  );
}
