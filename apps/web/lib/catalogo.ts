// Servicios web del catálogo (paso 17): misma lógica que obtenerHeroes y obtenerHeroe del código aprobado
// (lib/servicios.ts), con la base de NEXT_PUBLIC_NEXO_API y la respuesta validada con Zod (packages/dominio).
import { paginaDesdeNext, validarConEsquema } from "@dominio/catalogo";
import { esquemaHeroe, esquemaPaginaHeroes, type PaginaHeroes } from "@dominio/esquemas";
import type { Heroe } from "@dominio/tipos";
import { BASE, pedir } from "./http";

// GET /heroes?pagina=N → { count, next, previous, results } tal como lo manda la API, ya validado.
export async function obtenerHeroes(pagina: number): Promise<PaginaHeroes> {
  return validarConEsquema(esquemaPaginaHeroes, await pedir(`${BASE}/heroes?pagina=${pagina}`), `página ${pagina}`);
}

// GET /heroes/{id}. Un 404 lanza un error con status 404 (la página decide llamar a notFound()).
export async function obtenerHeroe(id: number): Promise<Heroe> {
  return validarConEsquema(esquemaHeroe, await pedir(`${BASE}/heroes/${id}`), `héroe ${id}`);
}

// Recorre las páginas una a una siguiendo next hasta que llega null. Las páginas van en orden porque
// cada una dice cuál es la siguiente; límite de seguridad por si la API devolviera un next que se repite.
export async function obtenerTodosLosHeroes(maximoPaginas = 20): Promise<Heroe[]> {
  const heroes: Heroe[] = [];
  let pagina: number | null = 1;
  for (let pedidas = 0; pagina !== null; pedidas++) {
    if (pedidas >= maximoPaginas) throw new Error(`La API devolvió más de ${maximoPaginas} páginas de héroes`);
    const datos: PaginaHeroes = await obtenerHeroes(pagina);
    heroes.push(...datos.results);
    pagina = paginaDesdeNext(datos.next);
  }
  return heroes;
}
