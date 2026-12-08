"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { filtrarHeroes } from "@dominio/filtrar";
import { escribirFiltros, leerFiltros } from "@dominio/filtrosUrl";
import type { Heroe } from "@dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

type Props = {
  heroes: Heroe[];
  // Clase de la lista: la pone la página (los estilos de enlace viven en catalogo.module.css).
  claseLista?: string;
};

// Búsqueda por nombre y filtro por rol. Componente cliente: recibe del servidor los héroes ya validados
// (datos serializables, sin funciones) y filtra en el navegador sin volver a pedir nada a la API.
// Los filtros viven en la URL (?nombre=&rol=) para poder compartir el enlace: al abrirlo, useSearchParams
// da los valores iniciales; al cambiarlos, escribirFiltros (usa serializarFiltros del paso 11) reemplaza la URL.
export function FiltrosCatalogo({ heroes, claseLista }: Props) {
  const parametros = useSearchParams();
  const router = useRouter();
  const ruta = usePathname();
  const [filtros, setFiltros] = useState(() => leerFiltros(parametros.toString()));

  const roles = heroes.map((heroe) => heroe.rol).filter((rol, indice, todos) => todos.indexOf(rol) === indice);
  const visibles = filtrarHeroes(heroes, filtros.nombre).filter((heroe) => !filtros.rol || heroe.rol === filtros.rol);

  function cambiar(cambio: { nombre?: string; rol?: string }) {
    const nuevos = { ...filtros, ...cambio };
    setFiltros(nuevos);
    // replace y no push: escribir en el buscador no debe llenar el historial; scroll: false mantiene la posición.
    router.replace(ruta + escribirFiltros(nuevos, parametros.toString()), { scroll: false });
  }

  return (
    <>
      <form role="search" aria-label="Filtrar héroes" onSubmit={(evento) => evento.preventDefault()}>
        <label>
          Buscar por nombre{" "}
          <input type="search" value={filtros.nombre} onChange={(evento) => cambiar({ nombre: evento.target.value })} />
        </label>{" "}
        <label>
          Rol{" "}
          <select value={filtros.rol} onChange={(evento) => cambiar({ rol: evento.target.value })}>
            <option value="">Todos</option>
            {roles.map((rol) => (
              <option key={rol} value={rol}>
                {rol}
              </option>
            ))}
          </select>
        </label>
      </form>
      <p role="status">
        {visibles.length} de {heroes.length} héroes
      </p>
      {visibles.length === 0 ? (
        <p>Ningún héroe coincide con los filtros.</p>
      ) : (
        <ul className={claseLista}>
          {visibles.map((heroe, indice) => (
            <li key={heroe.id}>
              {/* El primer retrato es el LCP del catálogo (medido con Lighthouse en el paso 25). */}
              <TarjetaHeroe heroe={heroe} prioridad={indice === 0} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
