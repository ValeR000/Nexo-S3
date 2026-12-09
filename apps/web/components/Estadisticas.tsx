import type { Heroe } from "@dominio/tipos";
import estilos from "./Estadisticas.module.css";

// Estadísticas de un héroe recorriendo un objeto con Object.entries (paso 5): añadir una estadística
// es añadir una propiedad, sin repetir el <li>.
// Rediseño: cada valor va escrito (lo que lee el lector de pantalla) y con una barra decorativa (aria-hidden)
// que lo dibuja sobre 100, como en la referencia.
export function Estadisticas({ heroe }: { heroe: Pick<Heroe, "fuerza" | "inteligencia" | "velocidad"> }) {
  const valores = { Fuerza: heroe.fuerza, Inteligencia: heroe.inteligencia, Velocidad: heroe.velocidad };
  return (
    <ul className={estilos.lista}>
      {Object.entries(valores).map(([nombre, valor]) => (
        <li key={nombre} className={estilos.fila}>
          <span className={estilos.nombre}>{nombre}:</span> <span className={estilos.valor}>{valor}</span>
          <span className={estilos.barra} aria-hidden="true">
            <span style={{ width: `${Math.min(valor, 100)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
