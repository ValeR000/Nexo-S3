import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

// Flat config de ESLint para TypeScript + React. Solo se usan configuraciones recomendadas;
// si una regla avisa, se corrige el código en lugar de desactivarla.
export default defineConfig([
  // plantillas se copia a apps/web en el paso 15 y tendrá su propio lint con Next.
  // .github/modernize es una carpeta local de una herramienta, fuera del repositorio (tiene su propio .gitignore).
  globalIgnores([
    "**/dist",
    "node_modules",
    "plantillas",
    "coverage",
    ".next",
    ".github/modernize",
    "playwright-report",
    "test-results",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat["recommended-latest"],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Accesibilidad en JSX: eslint-plugin-jsx-a11y en modo strict para todos los .tsx (labs y pruebas).
    // apps/web tiene su propio eslint.config.mjs (ESLint 10 usa el más cercano) y aplica la misma regla.
    files: ["**/*.tsx"],
    extends: [jsxA11y.flatConfigs.strict],
  },
  {
    // Archivos de configuración que corren en Node.
    files: ["*.config.{js,ts}", "labs/vite/vite.config.ts", "labs/signals/vite.config.ts"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.js"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
]);
