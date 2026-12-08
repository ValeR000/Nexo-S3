// Esquemas de los formularios de equipo (paso 20), construidos sobre equipoSchema (lib/formulario.ts, código
// aprobado): las reglas de nombre e integrantes son las mismas en «Guardar equipo» y en la edición de /equipos.
import { z } from "zod";
import { revisarContraMision } from "@dominio/formularios";
import type { Heroe, Mision } from "@dominio/tipos";
import { equipoSchema } from "./formulario";

// useFieldArray necesita objetos: cada integrante es { id } con el valor del <select> ("" = sin elegir).
// Se convierten a números y pasan por las reglas de equipoSchema (de 2 a 4, distintos).
const camposIntegrantes = z
  .array(z.object({ id: z.string().min(1, "Elige un héroe") }))
  .transform((campos) => campos.map((campo) => Number(campo.id)))
  .pipe(equipoSchema.shape.integrantes);

export const esquemaCamposEquipo = z.object({
  nombre: equipoSchema.shape.nombre,
  integrantes: camposIntegrantes,
});

export type CamposEquipo = z.input<typeof esquemaCamposEquipo>;

// Validación cruzada con la misión elegida, en el propio campo «integrantes»: corre cuando los integrantes ya son
// válidos (aunque el nombre tenga error, así se ven los dos a la vez). Presupuesto y roles van en un solo mensaje
// porque React Hook Form muestra un error por campo.
export function esquemaGuardarEquipo(heroes: Heroe[], mision: Mision | undefined) {
  return z.object({
    nombre: equipoSchema.shape.nombre,
    integrantes: camposIntegrantes.superRefine((ids, contexto) => {
      if (!mision) return;
      const { presupuesto, roles } = revisarContraMision(heroes, ids, mision);
      const mensaje = [presupuesto, roles].filter(Boolean).join(" ");
      if (mensaje) contexto.addIssue({ code: "custom", message: mensaje });
    }),
  });
}

// Edición en /equipos (PATCH): solo el nombre, con la misma regla.
export const esquemaNombreEquipo = equipoSchema.pick({ nombre: true });

// Edición en /equipos (PUT de integrantes): un texto «1, 2, 3» que se convierte y pasa por la misma regla.
export const esquemaIntegrantesTexto = z.object({
  integrantes: z
    .string()
    .refine(
      (texto) => texto.split(",").every((parte) => /^\s*[1-9]\d*\s*$/.test(parte)),
      "Escribe IDs de héroes (enteros positivos) separados por comas",
    )
    .transform((texto) => texto.split(",").map((parte) => Number(parte.trim())))
    .pipe(equipoSchema.shape.integrantes),
});
