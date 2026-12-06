// Reducer del equipo en formación. El estado son solo los IDs de los héroes
// (los datos de cada héroe vienen del catálogo), igual que en plantillas/web/context/equipo.tsx.
export const MAX_EQUIPO = 4;

export type AccionEquipo =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

// Mismas reglas que reclutar(): sin repetidos, máximo 4 y sin mutar el array recibido.
// Si la acción no cambia nada devuelve el mismo array, así React no vuelve a renderizar.
export function equipoReducer(ids: number[], accion: AccionEquipo): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (ids.includes(accion.id) || ids.length >= MAX_EQUIPO) return ids;
      return [...ids, accion.id];
    case "retirar":
      return ids.includes(accion.id) ? ids.filter((id) => id !== accion.id) : ids;
    case "vaciar":
      return ids.length === 0 ? ids : [];
  }
}
