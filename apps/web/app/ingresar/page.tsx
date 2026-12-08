import { FormularioAcceso } from "../../components/FormularioAcceso";
import { Pendiente } from "../../components/Pendiente";

// Registro e inicio de sesión contra la API docente (paso 19).
export default function Ingresar() {
  return (
    <main className="pagina">
      <h1>Ingresar</h1>
      <FormularioAcceso />
      <Pendiente pasos={[20]} titulo="Validación junto a cada campo">
        Valida alias y clave antes de enviar y muestra cada error junto a su campo. El envío, la carga y los errores de
        la API por estado (401, 409, 400 y red con «Reintentar») ya están (paso 19).
      </Pendiente>
    </main>
  );
}
