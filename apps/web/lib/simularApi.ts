// Respuestas simuladas de POST /equipos para el modo de desarrollo de GuardarEquipo (paso 21).
// Sirven para ver en la interfaz los casos que la API real casi nunca produce, sin tocar la API docente.
// El selector solo aparece con NODE_ENV=development (next dev); en el build de producción no existe.
import type { EntradaEquipo } from "@dominio/clienteTipado";

export type Simulacion = "formato" | "rechazo" | "red";

export const OPCIONES_SIMULACION: { valor: Simulacion; texto: string }[] = [
  { valor: "formato", texto: "Formato inválido (id «83» en texto)" },
  { valor: "rechazo", texto: "Rechazo de la API (400)" },
  { valor: "red", texto: "Red caída" },
];

// Convierte el valor del <select> sin usar "as": "" (o cualquier otro texto) significa usar la API real.
export function leerSimulacion(valor: string): Simulacion | null {
  return OPCIONES_SIMULACION.find((opcion) => opcion.valor === valor)?.valor ?? null;
}

const json = (status: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });

// Un fetch falso con la respuesta elegida. El de formato devuelve el equipo enviado, pero con el id en texto.
export function fetchSimulado(simulacion: Simulacion, entrada: EntradaEquipo): typeof fetch {
  return async () => {
    switch (simulacion) {
      case "formato":
        return json(201, { id: "83", usuarioId: 1, ...entrada, coste: 43, potencia: 106, roles: [] });
      case "rechazo":
        return json(400, { error: { codigo: "HTTP_400", mensaje: "El héroe 99 no existe (simulado)" } });
      case "red":
        throw new TypeError("Failed to fetch");
    }
  };
}
