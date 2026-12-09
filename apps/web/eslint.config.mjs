import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Accesibilidad: las reglas strict de eslint-plugin-jsx-a11y. El plugin ya lo registra eslint-config-next
    // (es la misma instancia, 6.10.2): aquí solo se suben sus reglas al nivel strict para los .tsx.
    files: ["**/*.tsx"],
    rules: jsxA11y.flatConfigs.strict.rules,
  },
  {
    // ESLint 10 aplica este archivo también cuando se ejecuta "eslint ." desde la raíz del repositorio.
    // rootDir absoluto: así las reglas de Next encuentran la app desde cualquier carpeta de trabajo.
    settings: { next: { rootDir: import.meta.dirname } },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
