import { equiposAleatorios } from "@dominio/equiposAleatorios";
import type { Heroe } from "@dominio/tipos";
import { cargarMediaWasm, potenciaJs, potenciaWasm, type MediaWasm } from "@dominio/potenciaWasm";

export const TAMANOS = [1, 1_000, 100_000];
export const REPETICIONES = 15;

// js: potenciaJs (resumirEquipo, que además suma costes y lista roles). jsBucle: el mismo bucle que potenciaWasm
// con la media escrita en JS, para comparar solo el motor. Tiempos en ms por pasada sobre los N equipos.
export type FilaCalculo = { equipos: number; js: number; jsBucle: number; wasm: number; iguales: boolean };
export type ResultadoMedicion = {
  carga: number; // mediana en ms de descargar + compilar + instanciar
  transferidos: number; // bytes transferidos por la red en la última descarga (0 si vino de caché)
  tamano: number; // bytes del binario
  calculos: FilaCalculo[];
};

export function mediana(valores: number[]): number {
  const orden = [...valores].sort((a, b) => a - b);
  const mitad = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[mitad] : (orden[mitad - 1] + orden[mitad]) / 2;
}

function cronometrar(tarea: () => void): number {
  const inicio = performance.now();
  tarea();
  return performance.now() - inicio;
}

// (a) y (b): cada repetición pide el .wasm sin caché (cache: "no-store" y una consulta distinta),
// y lo descarga, compila e instancia con instantiateStreaming, que es lo que paga la app al cargar.
async function medirCarga(url: string) {
  const tiempos: number[] = [];
  let transferidos = 0;
  for (let repeticion = 0; repeticion < REPETICIONES; repeticion++) {
    const pedida = url + "?medicion=" + Date.now() + "-" + repeticion;
    const inicio = performance.now();
    await cargarMediaWasm(pedida, (direccion) => fetch(direccion, { cache: "no-store" }));
    tiempos.push(performance.now() - inicio);
    const entradas = performance.getEntriesByName(new URL(pedida, window.location.href).href);
    const ultima = entradas[entradas.length - 1];
    if (ultima instanceof PerformanceResourceTiming) transferidos = ultima.transferSize;
  }
  const tamano = (await (await fetch(url, { cache: "no-store" })).arrayBuffer()).byteLength;
  return { carga: mediana(tiempos), transferidos, tamano };
}

// (c): N equipos (semilla fija) con cada motor, varias repeticiones y mediana. El .wasm ya está cargado:
// aquí solo se mide el cálculo, incluido el coste de cruzar de JS a WASM en cada héroe.
// performance.now() tiene una resolución de 0.1 ms en el navegador: cada medida repite la pasada hasta cubrir
// unos 100 000 equipos y divide, así N = 1 no sale 0. Antes de medir se hace una pasada de calentamiento.
const mediaJs: MediaWasm = (fuerza, inteligencia, velocidad) => (fuerza + inteligencia + velocidad) / 3;

function medirMotor(equipos: Heroe[][], potencia: (equipo: Heroe[]) => number) {
  const vueltas = Math.max(1, Math.ceil(100_000 / equipos.length));
  let suma = 0;
  const pasada = () => {
    suma = 0;
    for (const equipo of equipos) suma += potencia(equipo);
  };
  pasada();
  const tiempo = () => cronometrar(() => Array.from({ length: vueltas }, pasada)) / vueltas;
  return { tiempo, suma: () => suma };
}

async function medirCalculos(url: string): Promise<FilaCalculo[]> {
  const media = await cargarMediaWasm(url);
  return TAMANOS.map((cantidad) => {
    const equipos = equiposAleatorios(cantidad, 2024);
    const motores = [
      medirMotor(equipos, potenciaJs),
      medirMotor(equipos, (equipo) => potenciaWasm(equipo, mediaJs)),
      medirMotor(equipos, (equipo) => potenciaWasm(equipo, media)),
    ];
    const tiempos: number[][] = motores.map(() => []);
    for (let repeticion = 0; repeticion < REPETICIONES; repeticion++) {
      // El orden rota en cada repetición para que ningún motor vaya siempre primero o último.
      for (let paso = 0; paso < motores.length; paso++) {
        const indice = (repeticion + paso) % motores.length;
        tiempos[indice].push(motores[indice].tiempo());
      }
    }
    const [js, jsBucle, wasm] = tiempos.map(mediana);
    const sumas = motores.map((motor) => motor.suma());
    return { equipos: cantidad, js, jsBucle, wasm, iguales: sumas.every((suma) => suma === sumas[0]) };
  });
}

export async function medirWasm(url: string): Promise<ResultadoMedicion> {
  const carga = await medirCarga(url);
  const calculos = await medirCalculos(url);
  return { ...carga, calculos };
}
