import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// Pruebas unitarias y de componentes. Las de extremo a extremo (tests/e2e) las corre otra herramienta.
// Entorno por defecto: node; los archivos de componentes piden jsdom con el comentario @vitest-environment.
export default defineConfig({
  // Mismo alias que tsconfig.json (paths) y labs/vite/vite.config.ts.
  resolve: {
    alias: { "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)) },
    // apps/web trae su propio React 19 (apps/web/node_modules) y Testing Library usa el React 18 de la raíz.
    // Con dos copias los hooks fallan («Cannot read properties of null (reading 'useState')»): dedupe hace que
    // los componentes de apps/web importen en las pruebas la misma copia que Testing Library.
    dedupe: ["react", "react-dom"],
  },
  test: {
    // jest-dom: matchers para el DOM (toBeInTheDocument, toHaveTextContent…).
    setupFiles: ["tests/setup.ts"],
    exclude: [...configDefaults.exclude, "tests/e2e/**", "dist/**", "**/.next/**"],
  },
});
