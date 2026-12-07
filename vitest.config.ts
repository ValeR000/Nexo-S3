import { configDefaults, defineConfig } from "vitest/config";

// Pruebas unitarias y de componentes. Las de extremo a extremo (tests/e2e) las corre otra herramienta.
// Entorno por defecto: node; los archivos de componentes piden jsdom con el comentario @vitest-environment.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "tests/e2e/**", "dist/**", ".next/**"],
  },
});
