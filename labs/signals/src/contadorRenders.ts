import { useEffect, useSyncExternalStore } from "react";

export type Version = "react" | "signals";
export type Componente = "Contenedor" | "Catálogo" | "Saldo" | "Potencia" | "Equipo";
export const COMPONENTES: Componente[] = ["Contenedor", "Catálogo", "Saldo", "Potencia", "Equipo"];

export type Conteo = Record<Version, Record<Componente, number>>;

function ceros(): Record<Componente, number> {
  return { Contenedor: 0, Catálogo: 0, Saldo: 0, Potencia: 0, Equipo: 0 };
}

// Almacén fuera de React: si los contadores fueran estado de las versiones medidas, contar provocaría más renders.
let conteo: Conteo = { react: ceros(), signals: ceros() };
const oyentes = new Set<() => void>();

function avisar() {
  oyentes.forEach((oyente) => oyente());
}

export function registrarRender(version: Version, componente: Componente) {
  const deLaVersion = { ...conteo[version], [componente]: conteo[version][componente] + 1 };
  conteo = version === "react" ? { ...conteo, react: deLaVersion } : { ...conteo, signals: deLaVersion };
  avisar();
}

export function reiniciarRenders() {
  conteo = { react: ceros(), signals: ceros() };
  avisar();
}

export function leerRenders(): Conteo {
  return conteo;
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

// Un efecto sin dependencias corre después de cada commit del componente: cuenta los renders que llegaron al DOM.
// (En StrictMode el montaje cuenta doble; por eso el panel tiene «Poner a cero» antes de medir.)
export function useContarRender(version: Version, componente: Componente) {
  useEffect(() => {
    registrarRender(version, componente);
  });
}

export function useRenders(): Conteo {
  return useSyncExternalStore(suscribir, leerRenders);
}
