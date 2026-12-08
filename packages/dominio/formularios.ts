import { z } from "zod";
import { cubreRoles, resumirEquipo } from "./resumir";
import type { Heroe, Mision } from "./tipos";

// Esquemas de los formularios (paso 20). Siguen los contratos del openapi de la API v2 para que los errores se
// vean junto a cada campo antes de enviar; la API vuelve a validar y su 400 también se muestra.

// Contrato «Credenciales»: alias ^[a-z0-9_-]{3,40}$ y clave de 10 a 128 caracteres.
export const esquemaCredenciales = z.object({
  usuario: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,40}$/, "El alias lleva de 3 a 40 caracteres: minúsculas sin tildes, números, - o _"),
  clave: z
    .string()
    .min(10, "La clave debe tener al menos 10 caracteres")
    .max(128, "La clave no puede pasar de 128 caracteres"),
});

export const esquemaRol = z.enum(["Vanguardia", "Control", "Soporte"]);
export const ROLES = esquemaRol.options;

// Un campo numérico vacío llega como NaN (valueAsNumber): se explica en español en vez del mensaje de Zod.
const entero = (campo: string, minimo: number, maximo: number) =>
  z
    .number({ error: `Escribe ${campo} (un número)` })
    .int(`${campo[0].toUpperCase()}${campo.slice(1)} debe ser un número entero`)
    .min(minimo, `Mínimo ${minimo}`)
    .max(maximo, `Máximo ${maximo}`);

// Contrato «MisionEntrada» de POST /misiones (solo coordinación).
export const esquemaMisionEntrada = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre no puede pasar de 60 caracteres"),
  lugarId: z.number({ error: "Elige un lugar" }).int().min(1, "Elige un lugar"),
  presupuesto: entero("el presupuesto", 1, 1000),
  objetivo: entero("el objetivo", 1, 400),
  rolesRequeridos: z
    .array(esquemaRol)
    .min(1, "Elige al menos un rol")
    .max(3, "Elige como máximo 3 roles")
    .refine((roles) => new Set(roles).size === roles.length, "Los roles no se pueden repetir"),
});

export type MisionEntrada = z.output<typeof esquemaMisionEntrada>;

// Validación cruzada del equipo con la misión: coste total frente al presupuesto (resumirEquipo) y roles
// requeridos cubiertos (cubreRoles). Devuelve un mensaje por regla incumplida; vacío si el equipo sirve.
export function revisarContraMision(
  heroes: Heroe[],
  ids: number[],
  mision: Pick<Mision, "presupuesto" | "rolesRequeridos">,
): { presupuesto?: string; roles?: string } {
  const equipo = ids.flatMap((id) => heroes.filter((heroe) => heroe.id === id));
  const { coste } = resumirEquipo(equipo);
  const problemas: { presupuesto?: string; roles?: string } = {};
  if (coste > mision.presupuesto) {
    problemas.presupuesto = `El coste del equipo (${coste} créditos) supera el presupuesto de la misión (${mision.presupuesto}).`;
  }
  if (!cubreRoles(equipo, mision.rolesRequeridos)) {
    const faltan = mision.rolesRequeridos.filter((rol) => !equipo.some((heroe) => heroe.rol === rol));
    problemas.roles = `Faltan roles requeridos por la misión: ${faltan.join(", ")}.`;
  }
  return problemas;
}
