import type { Heroe } from "@dominio/tipos";

type Props = {
  heroe: Pick<Heroe, "nombre" | "arte">;
  ancho?: number;
};

// Retrato recortado del atlas (una imagen con todos los héroes en columnas × filas). background-size agranda
// el atlas para que cada celda mida lo mismo que el recuadro, y background-position elige la celda.
// El atlas mide 1536 × 1024 con 6 × 3 celdas: cada retrato es 3:4.
export function Retrato({ heroe, ancho = 96 }: Props) {
  if (!heroe.arte) return null;
  const { retrato, columna, fila, columnas, filas } = heroe.arte;
  const x = columnas > 1 ? (columna / (columnas - 1)) * 100 : 0;
  const y = filas > 1 ? (fila / (filas - 1)) * 100 : 0;
  return (
    <div
      role="img"
      aria-label={`Retrato de ${heroe.nombre}`}
      style={{
        width: ancho,
        aspectRatio: "3 / 4",
        flexShrink: 0,
        backgroundImage: `url("${retrato}")`,
        backgroundSize: `${columnas * 100}% ${filas * 100}%`,
        backgroundPosition: `${x}% ${y}%`,
        borderRadius: 6,
      }}
    />
  );
}
