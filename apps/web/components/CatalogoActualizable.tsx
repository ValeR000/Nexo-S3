"use client";

import { useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { describirError } from "../lib/http";
import { FiltrosCatalogo } from "./FiltrosCatalogo";

type Props = {
  // Héroes que la página ya cargó y validó en el servidor (SSR): se muestran sin esperar a nada.
  heroesIniciales: Heroe[];
  claseLista?: string;
};

type Estado = { tipo: "listo" } | { tipo: "actualizando" } | { tipo: "error"; mensaje: string };

// Catálogo con «Actualizar» (paso 25). La primera carga llega del servidor; «Actualizar» invalida la caché
// del catálogo público (cacheHeroes) y vuelve a pedir los héroes desde el navegador. Esa carga queda en la caché:
// el planificador de /formacion/[id] la reutiliza sin volver a pedirla.
export function CatalogoActualizable({ heroesIniciales, claseLista }: Props) {
  const [heroes, setHeroes] = useState(heroesIniciales);
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });

  async function actualizar() {
    setEstado({ tipo: "actualizando" });
    try {
      // Carga diferida: la caché arrastra Zod y los esquemas. La lista inicial ya viene validada del servidor,
      // así que ese código solo se descarga si alguien pulsa «Actualizar» (si falla, se trata como otro error).
      const { cacheHeroes } = await import("../lib/catalogoCliente");
      cacheHeroes.invalidar();
      setHeroes(await cacheHeroes.obtener());
      setEstado({ tipo: "listo" });
    } catch (error: unknown) {
      // La caché olvida la carga fallida: pulsar otra vez «Actualizar» hace una nueva.
      setEstado({ tipo: "error", mensaje: describirError(error) });
    }
  }

  return (
    <>
      <div>
        {/* Desactivado mientras carga: así una respuesta vieja no puede pisar a una más nueva. */}
        <button type="button" onClick={actualizar} disabled={estado.tipo === "actualizando"}>
          {estado.tipo === "actualizando" ? "Actualizando…" : "Actualizar"}
        </button>
        {estado.tipo === "actualizando" && <p role="status">Actualizando el catálogo…</p>}
        {estado.tipo === "error" && (
          <p role="alert">
            No se pudo actualizar el catálogo. {estado.mensaje} Se siguen mostrando los datos anteriores.
          </p>
        )}
      </div>
      <FiltrosCatalogo heroes={heroes} claseLista={claseLista} />
    </>
  );
}
