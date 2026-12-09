import Image from "next/image";
import type { Heroe } from "@dominio/tipos";

type Props = {
  heroe: Pick<Heroe, "arte">;
  // Ancho aproximado de la celda en píxeles CSS: solo sirve para `sizes` (el ancho real lo pone el CSS del padre).
  ancho?: number;
  // true en la primera tarjeta visible del catálogo, candidata a LCP: se precarga sin lazy loading.
  prioridad?: boolean;
  className?: string;
};

// Medidas del atlas de cuerpos completos de la API (campo arte.cuerpoCompleto): 1536 × 1024, 6 × 3 celdas de 3:4.
const ATLAS_ANCHO = 1536;
const ATLAS_ALTO = 1024;

// Rediseño: figura de cuerpo entero recortada del atlas, como Retrato pero con medidas relativas. El recuadro
// ocupa el ancho de su contenedor con proporción 3:4; dentro, el atlas mide columnas × 100 % y se desplaza hasta
// la celda del héroe. Es decorativa (alt=""): el nombre del héroe siempre está escrito junto a la figura.
// Todas las figuras del mismo tamaño piden la misma URL optimizada, así que el atlas se descarga una vez.
export function CuerpoCompleto({ heroe, ancho = 280, prioridad = false, className }: Props) {
  if (!heroe.arte?.cuerpoCompleto) return null;
  const { cuerpoCompleto, columna, fila, columnas, filas } = heroe.arte;
  return (
    <div
      className={className}
      style={{ position: "relative", aspectRatio: "3 / 4", overflow: "hidden" }}
      aria-hidden="true"
    >
      <Image
        src={cuerpoCompleto}
        alt=""
        width={ATLAS_ANCHO}
        height={ATLAS_ALTO}
        sizes={`${columnas * ancho}px`}
        preload={prioridad}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : "auto"}
        style={{
          position: "absolute",
          left: `${-columna * 100}%`,
          top: `${-fila * 100}%`,
          width: `${columnas * 100}%`,
          height: `${filas * 100}%`,
          maxWidth: "none",
        }}
      />
    </div>
  );
}
