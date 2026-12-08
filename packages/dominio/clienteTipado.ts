// Contrato tipado del guardado de equipos (paso 21): lo comparten el cliente HTTP (apps/web/lib/equipos.ts),
// la interfaz (GuardarEquipo) y las pruebas, así todos hablan de los mismos casos.
import type { Equipo } from "./tipos";

// Cuerpo de POST y PUT /equipos (contrato «EquipoEntrada»): nombre de 3 a 60 caracteres y de 2 a 4 integrantes.
export type EntradaEquipo = { nombre: string; integrantes: number[] };

// Por qué falló el guardado. Cada caso trae solo los datos que tiene sentido mostrar:
// formato → la API respondió 2xx pero el JSON no es un Equipo (por ejemplo, id "83" en texto);
// http → la API rechazó la petición (400, 401, 5xx…) con su mensaje;
// red → no hubo respuesta (fetch rechazó).
export type FalloGuardado =
  { tipo: "formato"; detalle: string } | { tipo: "http"; status: number; mensaje: string } | { tipo: "red" };

// Resultado discriminado por ok: con ok true hay equipo; con ok false hay fallo. Nunca los dos.
export type ResultadoGuardado = { ok: true; equipo: Equipo } | { ok: false; fallo: FalloGuardado };

// Rama imposible de un switch exhaustivo: si alguien agrega un caso a FalloGuardado y no lo atiende,
// el valor ya no es never y TypeScript marca el error al compilar.
export function noDebeOcurrir(valor: never): never {
  throw new Error(`Caso no previsto: ${JSON.stringify(valor)}`);
}

// Texto para la interfaz de cada caso.
export function mensajeFallo(fallo: FalloGuardado): string {
  switch (fallo.tipo) {
    case "formato":
      return `La API respondió, pero con un formato inválido (${fallo.detalle}).`;
    case "http":
      return `La API respondió ${fallo.status}: ${fallo.mensaje}`;
    case "red":
      return "Error de red: no se pudo conectar con la API. Revisa tu conexión.";
    default:
      return noDebeOcurrir(fallo);
  }
}
