import type { ReactNode } from "react";

export type VarianteAviso = "info" | "exito" | "error";

type Props = {
  variante: VarianteAviso;
  children?: ReactNode;
};

// Mensaje para el usuario. Los errores usan role="alert" (se anuncian de inmediato);
// info y éxito usan role="status" (se anuncian sin interrumpir).
// Se renderiza aunque esté vacío para que la región viva exista antes de que llegue el texto.
export function Aviso({ variante, children }: Props) {
  return (
    <p role={variante === "error" ? "alert" : "status"} className={"aviso aviso-" + variante}>
      {children}
    </p>
  );
}
