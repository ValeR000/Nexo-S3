import type { Heroe } from "./tipos";

// Generador pseudoaleatorio con semilla (mulberry32): la misma semilla da siempre los mismos equipos,
// así las pruebas de paridad y la medición se pueden repetir.
export function generador(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Equipos de 1 a 4 héroes con atributos enteros entre 0 y 100 (como el catálogo).
// Con decimales = true los atributos llevan decimales, para probar que nada redondea antes de tiempo.
export function equiposAleatorios(cantidad: number, semilla: number, decimales = false): Heroe[][] {
  const azar = generador(semilla);
  const atributo = () => (decimales ? azar() * 100 : Math.floor(azar() * 101));
  return Array.from({ length: cantidad }, (_, numero) =>
    Array.from({ length: 1 + Math.floor(azar() * 4) }, (_, posicion) => ({
      id: numero * 4 + posicion + 1,
      nombre: "Héroe " + (numero * 4 + posicion + 1),
      rol: "Control",
      coste: 10,
      fuerza: atributo(),
      inteligencia: atributo(),
      velocidad: atributo(),
    })),
  );
}
