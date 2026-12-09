import { z } from "zod";
import type { Asignacion, Equipo, Heroe, Mision, Sesion, Usuario } from "./tipos";
import { esObjeto, type EstadoCarga } from "./estado";

// Mensajes de error de Zod en español.
z.config(z.locales.es());

// Anotar con z.ZodType<Heroe> hace que TypeScript avise si el esquema y el tipo Heroe se desalinean.
export const esquemaHeroe: z.ZodType<Heroe> = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  poder: z.string().optional(),
  descripcion: z.string().optional(),
  arte: z
    .object({
      retrato: z.string(),
      cuerpoCompleto: z.string().optional(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

export const esquemaListaHeroes = z.array(esquemaHeroe);

export const esquemaMision: z.ZodType<Mision> = z.object({
  id: z.number(),
  nombre: z.string(),
  presupuesto: z.number(),
  objetivo: z.number(),
  rolesRequeridos: z.array(z.string()),
  riesgo: z.string().optional(),
  descripcion: z.string().optional(),
});

// Las misiones son opcionales para el laboratorio: si faltan o no son válidas, devuelve [].
// Acepta la respuesta de /catalogo (campo misiones) o una página de /misiones (campo results).
export function validarMisiones(respuesta: unknown): Mision[] {
  if (!esObjeto(respuesta)) return [];
  const lista = "results" in respuesta ? respuesta.results : respuesta.misiones;
  const resultado = z.array(esquemaMision).safeParse(lista);
  return resultado.success ? resultado.data : [];
}

// Respuesta completa de /catalogo (API v2) que usa Next en el servidor: héroes y misiones obligatorios.
// z.object descarta los campos que no están en el esquema (slug, poder, descripcion…), así al componente
// cliente solo llegan datos validados y serializables.
export const esquemaCatalogo = z.object({
  heroes: esquemaListaHeroes,
  misiones: z.array(esquemaMision),
});

// Forma de una página de /heroes (API v1 y v2): { count, next, previous, results }.
export const esquemaPaginaHeroes = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: esquemaListaHeroes,
});

export type PaginaHeroes = z.infer<typeof esquemaPaginaHeroes>;

// Equipo de la API v2: respuesta de GET /equipos/{id}, POST (201), PUT y PATCH (200).
export const esquemaEquipo: z.ZodType<Equipo> = z.object({
  id: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
  nombre: z.string(),
  integrantes: z.array(z.number().int().positive()),
  coste: z.number(),
  potencia: z.number(),
  roles: z.array(z.string()),
});

// GET /equipos devuelve un arreglo de equipos (solo los de la cuenta del token).
export const esquemaListaEquipos = z.array(esquemaEquipo);

// Asignación de la API v2: respuesta de GET /asignaciones/{id}, POST (201), PUT y PATCH (200).
export const esquemaAsignacion: z.ZodType<Asignacion> = z.object({
  id: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
  equipoId: z.number().int().positive(),
  misionId: z.number().int().positive(),
});

export const esquemaListaAsignaciones = z.array(esquemaAsignacion);

// Usuario de la API v2 (contrato «Usuario»): respuesta de GET /auth/me. El rol solo puede ser uno de los dos.
export const esquemaUsuario: z.ZodType<Usuario> = z.object({
  id: z.number().int().positive(),
  usuario: z.string(),
  rol: z.enum(["operador", "coordinador"]),
});

// Sesión de la API v2 (contrato «Sesion»): respuesta de registro (201) y login (200).
// Un token vacío no sirve para Authorization: se rechaza aquí y no llega al Context.
export const esquemaSesion: z.ZodType<Sesion> = z.object({
  token: z.string().min(1),
  expiraEn: z.string(),
  usuario: esquemaUsuario,
});

export function rutaLegible(ruta: PropertyKey[], inicio = "heroes"): string {
  return ruta.reduce<string>(
    (texto, parte) => (typeof parte === "number" ? texto + "[" + parte + "]" : texto + "." + String(parte)),
    inicio,
  );
}

// Recibe la respuesta cruda de /catalogo y devuelve un EstadoCarga ya validado.
export function validarCatalogo(respuesta: unknown): EstadoCarga<Heroe[]> {
  if (!esObjeto(respuesta)) {
    return { estado: "error", mensaje: "La respuesta del catálogo no es un objeto JSON" };
  }
  if (!("heroes" in respuesta)) {
    return { estado: "error", mensaje: "La respuesta del catálogo no trae el campo heroes" };
  }
  const resultado = esquemaListaHeroes.safeParse(respuesta.heroes);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    return {
      estado: "error",
      mensaje: "Catálogo inválido: el campo " + rutaLegible(problema.path) + " no es válido (" + problema.message + ")",
    };
  }
  return { estado: "listo", datos: resultado.data };
}

// Lugar del catálogo v2 (GET /lugares): el formulario de nueva misión elige uno por su ID (paso 20).
export const esquemaLugar = z.object({ id: z.number().int().positive(), nombre: z.string() });
export type Lugar = z.infer<typeof esquemaLugar>;

// Página de /lugares: { count, next, previous, results }. Hay tres lugares: caben en la primera página.
export const esquemaPaginaLugares = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(esquemaLugar),
});

// GraphQL de la API v2 (paso 22). Solo se validan los campos que piden la consulta y la mutación de
// apps/web/lib/consultas.ts (código aprobado); el esquema del servidor está en …/api/nexo/v2/graphql/schema.
// query Mision → mision { nombre lugar { nombre } heroes { id nombre rol } }.
export const esquemaMisionGraphql = z.object({
  nombre: z.string(),
  lugar: z.object({ nombre: z.string() }),
  heroes: z.array(z.object({ id: z.number().int().positive(), nombre: z.string(), rol: z.string() })),
});

export type MisionGraphql = z.infer<typeof esquemaMisionGraphql>;

// mutation Asignar → asignarEquipo { id equipoId misionId } (sin usuarioId, a diferencia de la REST).
export const esquemaAsignacionGraphql = z.object({
  id: z.number().int().positive(),
  equipoId: z.number().int().positive(),
  misionId: z.number().int().positive(),
});

export type AsignacionGraphql = z.infer<typeof esquemaAsignacionGraphql>;
