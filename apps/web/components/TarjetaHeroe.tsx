import type { Heroe } from "@dominio/tipos";
import { CuerpoCompleto } from "./CuerpoCompleto";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { Estadisticas } from "./Estadisticas";
import { Retrato } from "./Retrato";
import styles from "./TarjetaHeroe.module.css";
import extra from "./TarjetaArsenal.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  // Si llega, la tarjeta muestra el botón «Reclutar agente», que alterna: aria-pressed dice si el héroe ya está en
  // el equipo y otro clic lo retira. En el catálogo no llega.
  onAlternar?: (heroe: Heroe) => void;
  // true cuando el equipo ya tiene 4 héroes y este no está en él.
  bloqueada?: boolean;
  // Paso 25: true en la primera tarjeta visible, cuya figura suele ser el LCP (se precarga).
  prioridad?: boolean;
};

// Tarjeta de un héroe (pasos 2 y 15, conectada a los datos en el paso 17). Recibe los datos por props;
// no hace peticiones. El nombre enlaza al expediente con EnlaceHeroe.
// Paso 36: estilos en TarjetaHeroe.module.css (aprobado, sin cambios), solo con tokens.
// Rediseño: TarjetaArsenal.module.css añade la figura de cuerpo completo (atlas arte.cuerpoCompleto), la insignia
// de rol, la marca «En tu equipo», el coste y las barras de estadísticas, como el arsenal de la referencia.
export function TarjetaHeroe({ heroe, seleccionada = false, onAlternar, bloqueada = false, prioridad = false }: Props) {
  const tieneCuerpo = Boolean(heroe.arte?.cuerpoCompleto);
  return (
    <article
      aria-label={`Ficha de ${heroe.nombre}`}
      className={`${styles.tarjeta} ${extra.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
    >
      {tieneCuerpo && (
        <div className={extra.visual}>
          <CuerpoCompleto heroe={heroe} prioridad={prioridad} className={extra.figura} />
          {/* Repite el rol escrito debajo: decorativa para no leerlo dos veces. */}
          <span className={extra.insigniaRol} aria-hidden="true">
            {heroe.rol}
          </span>
          {seleccionada && onAlternar && <span className={extra.enEquipo}>En tu equipo</span>}
        </div>
      )}
      <div className={`${styles.cuerpo} ${extra.cuerpo}`}>
        {!tieneCuerpo && <Retrato heroe={heroe} prioridad={prioridad} />}
        {heroe.poder && <p className={extra.poder}>{heroe.poder}</p>}
        <h3 className={`${styles.nombre} ${extra.nombre}`}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p className={`${styles.rol} ${extra.rol}`}>
          {heroe.rol} · <span className={extra.precio}>{heroe.coste} créditos</span>
        </p>
        <Estadisticas heroe={heroe} />
        {onAlternar && (
          // Botón de alternancia: el nombre accesible es siempre «Reclutar agente» y aria-pressed anuncia el estado
          // («Reclutar agente, botón, presionado»). El nombre no cambia: quien busca los botones «Reclutar» de la
          // lista (un lector de pantalla o la prueba de recorrido) no los ve desplazarse tras cada clic. Retirar
          // con su propio nombre sigue en los puestos del escuadrón. «+» y «✓» son decorativos (aria-hidden).
          <button
            type="button"
            className={`boton-primario ${extra.agregar}`}
            aria-pressed={seleccionada}
            disabled={!seleccionada && bloqueada}
            onClick={() => onAlternar(heroe)}
          >
            <span aria-hidden="true">{seleccionada ? "✓ " : "+ "}</span>
            Reclutar agente
          </button>
        )}
      </div>
    </article>
  );
}
