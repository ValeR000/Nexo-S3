import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  turbopack: { root: path.join(__dirname, "../..") },
  // Paso 25: next/image solo optimiza imágenes remotas permitidas. Se permite únicamente la carpeta de imágenes
  // de la API docente (atlas de retratos y de cuerpos completos), no cualquier dominio.
  images: {
    remotePatterns: [new URL("https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/**")],
  },
};

export default nextConfig;
