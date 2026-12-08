import { FormularioAcceso } from "../../components/FormularioAcceso";

// Registro e inicio de sesión contra la API docente (paso 19), con validación junto a cada campo (paso 20).
export default function Ingresar() {
  return (
    <main className="pagina">
      <h1>Ingresar</h1>
      <FormularioAcceso />
    </main>
  );
}
