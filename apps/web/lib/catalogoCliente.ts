// Caché del catálogo público en el navegador (paso 25), con crearCacheCatalogo (código aprobado).
// Solo para los héroes, que son iguales para todo el mundo: nada que dependa de la sesión (equipos,
// asignaciones, usuario) pasa por aquí, porque al cerrar sesión o cambiar de cuenta quedaría en memoria.
// Es un módulo de una sola instancia por pestaña: /formacion/1, /formacion/2 y «Actualizar» en /catalogo
// comparten la misma carga mientras no se recargue la página.
// Solo se llama desde efectos y eventos (en el navegador): en el servidor esta caché sería compartida
// entre peticiones de distintas personas.
import type { Heroe } from "@dominio/tipos";
import { crearCacheCatalogo } from "./cacheCatalogo";
import { obtenerTodosLosHeroes } from "./catalogo";

export const cacheHeroes = crearCacheCatalogo<Heroe[]>(() => obtenerTodosLosHeroes());
