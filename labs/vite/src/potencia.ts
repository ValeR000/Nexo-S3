import { useEffect, useState } from "react";
import { crearCalculadoraPotencia, type CalculadoraPotencia } from "@dominio/potenciaWasm";

// Ruta del binario que genera `npm run build:wasm` (labs/vite/public → se sirve en la raíz del sitio).
// Con ?wasm=roto, solo en desarrollo, se pide una ruta que no existe para ver el fallback.
// (El servidor de Vite responde a esa ruta con index.html y Content-Type text/html: instantiateStreaming lo rechaza.)
export function urlWasm(base: string, busqueda: string, desarrollo: boolean): string {
  const roto = desarrollo && new URLSearchParams(busqueda).get("wasm") === "roto";
  return base + (roto ? "no-existe/potencia.wasm" : "potencia.wasm");
}

// Una sola carga por página: todos los paneles comparten la misma promesa.
let calculadora: Promise<CalculadoraPotencia> | null = null;

export function cargarCalculadora(): Promise<CalculadoraPotencia> {
  calculadora ??= crearCalculadoraPotencia(
    urlWasm(import.meta.env.BASE_URL, window.location.search, import.meta.env.DEV),
  );
  return calculadora;
}

// null mientras carga. El efecto solo sincroniza con algo externo (la descarga del .wasm), no copia estado.
export function useCalculadoraPotencia(): CalculadoraPotencia | null {
  const [lista, setLista] = useState<CalculadoraPotencia | null>(null);
  useEffect(() => {
    let activo = true;
    cargarCalculadora().then((resultado) => {
      if (activo) setLista(resultado);
    });
    return () => {
      activo = false;
    };
  }, []);
  return lista;
}
