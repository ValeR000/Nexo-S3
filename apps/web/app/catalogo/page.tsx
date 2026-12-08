import { connection } from "next/server";
import { cargarHeroes } from "@dominio/catalogo";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import estilos from "./catalogo.module.css";

// Catálogo completo. Componente de servidor: pide las páginas de /heroes de la API v2 con
// cargarHeroes (packages/dominio: Promise.all + validación Zod) y enlaza cada héroe a su expediente.
// Si la API falla o responde datos inválidos, el error lo muestra app/error.tsx.
// connection(): se renderiza en cada petición y no durante next build, así el build no depende de que la API
// esté disponible y el catálogo no queda congelado. La caché llega en el paso 25.
export default async function Catalogo() {
  await connection();
  const heroes = await cargarHeroes(API_NEXO);
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <p>{heroes.length} héroes disponibles</p>
      <ul className={estilos.lista}>
        {heroes.map((heroe) => (
          <li key={heroe.id}>
            <EnlaceHeroe heroe={heroe} /> · {heroe.rol} · {heroe.coste} créditos
          </li>
        ))}
      </ul>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y dibuja{" "}
        {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché del paso 25 para no
        repetir peticiones.
      </Pendiente>
    </main>
  );
}
