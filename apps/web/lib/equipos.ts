// Servicio web de equipos (paso 17): misma lógica que crearEquipo del código aprobado (lib/servicios.ts),
// con la base de NEXT_PUBLIC_NEXO_API y la respuesta 201 validada con Zod (packages/dominio).
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaEquipo } from "@dominio/esquemas";
import type { Equipo } from "@dominio/tipos";
import { BASE, pedir } from "./http";

export type EntradaEquipo = { nombre: string; integrantes: number[] };

// POST /equipos con el token en Authorization. El frontend no valida la sesión: si el token falta o no
// sirve, la API responde 401 y pedir lanza un error con ese status y el mensaje de la API («Inicia sesión»).
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  const respuesta = await pedir(`${BASE}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return validarConEsquema(esquemaEquipo, respuesta, "equipo creado");
}
