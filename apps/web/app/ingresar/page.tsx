import type { Metadata } from "next";
import { FormularioAcceso } from "../../components/FormularioAcceso";

export const metadata: Metadata = { title: "Ingresar" };

// Registro e inicio de sesión contra la API docente (paso 19), con validación junto a cada campo (paso 20).
export default function Ingresar() {
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <h1>Ingresar</h1>
      <FormularioAcceso />
    </main>
  );
}
