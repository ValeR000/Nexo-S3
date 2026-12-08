import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre no puede pasar de 60 caracteres"),
  integrantes: z
    .array(z.number().int().positive())
    .min(2, "Elige al menos 2 héroes")
    .max(4, "Elige como máximo 4 héroes")
    .refine((ids) => new Set(ids).size === ids.length, "Los integrantes deben ser distintos"),
});

export function leerFormulario(form: FormData) {
  const nombre = form.get("nombre");
  const datos = {
    nombre: typeof nombre === "string" ? nombre : "",
    integrantes: form.getAll("integrantes").map((valor) => Number(valor)),
  };
  return equipoSchema.safeParse(datos);
}
