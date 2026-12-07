import { useEffect, useRef, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import type { EstadoCarga } from "@dominio/estado";
import { validarCatalogo } from "@dominio/esquemas";
import { cargarHeroes, cargarMisiones, clasificarFallo } from "@dominio/catalogo";

// El catálogo admite un estado más que EstadoCarga: la cancelación hecha por el usuario no es un error.
export type EstadoCatalogo = EstadoCarga<Heroe[]> | { estado: "cancelado" };

// Espera ms milisegundos; si se aborta la señal, rechaza con su AbortError.
function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

async function cargarDatos(
  url: string,
  signal: AbortSignal,
): Promise<{ heroes: EstadoCarga<Heroe[]>; misiones: Mision[] }> {
  const parametros = new URLSearchParams(window.location.search);
  // Solo en desarrollo: ?fixture=invalido carga un catálogo con un coste como texto para ver el error de validación.
  if (import.meta.env.DEV && parametros.get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json?raw");
    const datos: unknown = JSON.parse(modulo.default);
    return { heroes: validarCatalogo(datos), misiones: [] };
  }
  // Las peticiones salen ya; el mismo signal las corta si se cancela o se desmonta el catálogo.
  const peticiones = Promise.all([cargarHeroes(url, signal), cargarMisiones(url, signal).catch((): Mision[] => [])]);
  // Solo en desarrollo: ?lento=1 mantiene el estado "cargando" al menos 2 s, con las peticiones ya en curso
  // y bajo el mismo AbortController, para poder pulsar "Cancelar carga" u "Ocultar catálogo".
  const [[heroes, misiones]] = await Promise.all([
    peticiones,
    import.meta.env.DEV && parametros.get("lento") === "1" ? esperar(2000, signal) : undefined,
  ]);
  return { heroes: { estado: "listo", datos: heroes }, misiones };
}

// Carga héroes y misiones de la API v1. Cada cambio de url o cada reintento lanza una carga nueva;
// la limpieza del efecto aborta la anterior (también al desmontar el componente que usa el hook).
// Cada resultado se guarda con la clave de la petición que lo produjo (url + intento).
type Resultado = { clave: string; catalogo: EstadoCatalogo; misiones: Mision[] };

function claveDe(url: string, intento: number): string {
  return url + "#" + intento;
}

export function useCatalogo(url: string) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const controlador = useRef<AbortController | null>(null);
  const clave = claveDe(url, intento);
  useEffect(() => {
    const controller = new AbortController();
    const claveCarga = claveDe(url, intento);
    controlador.current = controller;
    cargarDatos(url, controller.signal)
      .then(({ heroes, misiones }) => {
        if (!controller.signal.aborted) setResultado({ clave: claveCarga, catalogo: heroes, misiones });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const fallo = clasificarFallo(error);
        const catalogo: EstadoCatalogo =
          fallo.tipo === "cancelado" ? { estado: "cancelado" } : { estado: "error", mensaje: fallo.mensaje };
        setResultado({ clave: claveCarga, catalogo, misiones: [] });
      });
    return () => controller.abort();
  }, [url, intento]);
  // "cargando" no se guarda: se deriva. Si el último resultado es de otra petición (otra url u otro intento),
  // la actual todavía no ha respondido. Así el efecto no tiene que llamar a setState al empezar.
  const vigente = resultado?.clave === clave ? resultado : null;
  const catalogo: EstadoCatalogo = vigente ? vigente.catalogo : { estado: "cargando" };
  const misiones = vigente ? vigente.misiones : [];
  const cancelar = () => {
    controlador.current?.abort();
    setResultado({ clave, catalogo: { estado: "cancelado" }, misiones: [] });
  };
  // Cambiar el contador cambia la clave y las dependencias del efecto: React limpia la carga anterior y lanza otra.
  const reintentar = () => setIntento((n) => n + 1);
  return { catalogo, misiones, cancelar, reintentar };
}
