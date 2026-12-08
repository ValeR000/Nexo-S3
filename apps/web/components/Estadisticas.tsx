import type { Heroe } from "@dominio/tipos";

// Estadísticas de un héroe recorriendo un objeto con Object.entries (paso 5): añadir una estadística
// es añadir una propiedad, sin repetir el <li>.
export function Estadisticas({ heroe }: { heroe: Pick<Heroe, "fuerza" | "inteligencia" | "velocidad"> }) {
  const valores = { Fuerza: heroe.fuerza, Inteligencia: heroe.inteligencia, Velocidad: heroe.velocidad };
  return (
    <ul>
      {Object.entries(valores).map(([nombre, valor]) => (
        <li key={nombre}>
          {nombre}: {valor}
        </li>
      ))}
    </ul>
  );
}
