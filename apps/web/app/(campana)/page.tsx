import type { Metadata } from "next";
import Image from "next/image";
import { interpretarCatalogo } from "@dominio/catalogo";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { MisionesCampana } from "../../components/MisionesCampana";
import estilos from "./campana.module.css";

export const metadata: Metadata = { title: "Campaña" };

// Campaña: portada y misiones. Componente de servidor (paso 16): carga las misiones con
// cargarCatalogoServidor(API_NEXO) en cada petición (no-store) y las valida con Zod antes de dibujarlas.
// Vive en el grupo de rutas (campana): la carpeta no cambia la URL (sigue siendo /), pero su loading.tsx
// solo envuelve esta página y no a /heroes/[id], que así conserva su 404 real.
// Rediseño (referencia de la docente): portada con imagen de fondo y degradado, franja «Distintos poderes. Un mismo
// propósito.» y la rejilla de misiones con su expediente en diálogo (MisionesCampana, componente cliente).
export default async function Campana() {
  const { heroes, misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    
    <main id="contenido" tabIndex={-1} className={`pagina ${estilos.campana}`}>
      <section aria-labelledby="titulo-portada" className={estilos.portada}>
        {/* Paso 25: imagen de portada con next/image. Rediseño: la ilustración de la referencia (la sirve la docente
            en la misma carpeta que los atlas). Es la candidata a LCP: se precarga con prioridad alta y sin lazy
            loading; fill la ajusta a la tarjeta y sizes dice que ocupa el ancho de .pagina (90 % hasta 1296 px). */}
        <Image
          className={estilos.fondoPortada}
          src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
          alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
          fill
          sizes="(max-width: 1440px) 90vw, 1296px"
          preload
          loading="eager"
          fetchPriority="high"
        />
        <div className={estilos.textoPortada}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada" className={estilos.titular}>
            El mañana <br />
            necesita <br />
            <em>un equipo.</em>
          </h1>
          <p className={estilos.bajada}>
            Elige a quienes harán la diferencia. <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <a href="#misiones" className="boton-primario">
            Elegir una misión <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={estilos.piePortada}>
          <p>01 / Protocolo amanecer</p>
          <p>
            {heroes.length} agentes · {misiones.length} misiones

            totalMisiones: {misiones.length},
            presupuestoTotal: {misiones.reduce((suma, mision) => suma + mision.presupuesto, 0 )},
            objetivoMayor: {misiones.reduce((mayor, mision) => Math.max(mayor, mision.objetivo), 0)},
            rolesRequeridos: {[...new Set(misiones.flatMap((mision) => mision.rolesRequeridos))]},
          </p>
        </div>
      </section>

      <div className={estilos.cinta}>
        <p>Un universo original</p>
        <p className={estilos.lemaCinta}>Distintos poderes. Un mismo propósito.</p>
        <p>Reto 04 / Frontend</p>
      </div>

      <section aria-labelledby="titulo-misiones" id="misiones" className={estilos.misiones}>
        <div className={estilos.tituloSeccion}>
          <p className="kicker">01 / El objetivo</p>
          <h2 id="titulo-misiones">La ciudad no espera.</h2>
          <p>Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.</p>
        </div>
        <MisionesCampana misiones={misiones} />
      </section>


    </main>
  );
}
