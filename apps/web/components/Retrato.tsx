import Image from "next/image";
import type { Heroe } from "@dominio/tipos";

type Props = {
  heroe: Pick<Heroe, "nombre" | "arte">;
  ancho?: number;
  // true para el retrato que suele ser el elemento LCP (el primero del catálogo, el del expediente):
  // se precarga con prioridad alta y sin lazy loading. El resto se carga en diferido (lazy, por defecto).
  prioridad?: boolean;
};

// Medidas del atlas (1536 × 1024, 6 × 3 celdas): cada retrato es 3:4. Se declaran para que next/image
// calcule la proporción y reserve el espacio (sin saltos de diseño).
const ATLAS_ANCHO = 1536;
const ATLAS_ALTO = 1024;

// Retrato recortado del atlas (una imagen con todos los héroes en columnas × filas). Paso 25: con next/image.
// El recuadro mide `ancho` y oculta lo que sobra; dentro, el atlas entero se dibuja a columnas × ancho y se
// desplaza para que la celda del héroe caiga en el recuadro. sizes declara ese ancho real, así Next.js sirve el
// atlas redimensionado y en WebP/AVIF en vez del PNG original de 3,3 MB. Todos los retratos del mismo tamaño
// piden la misma URL optimizada: el navegador la descarga una vez.
export function Retrato({ heroe, ancho = 96, prioridad = false }: Props) {
  if (!heroe.arte) return null;
  const { retrato, columna, fila, columnas, filas } = heroe.arte;
  return (
    <div
      role="img"
      aria-label={`Retrato de ${heroe.nombre}`}
      style={{
        position: "relative",
        width: ancho,
        aspectRatio: "3 / 4",
        flexShrink: 0,
        overflow: "hidden",
        borderRadius: "var(--radio-sm)",
      }}
    >
      <Image
        src={retrato}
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
