import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "labs/vite",
  // .env, .env.local y .env.example viven en la raíz del repositorio.
  envDir: "../..",
  plugins: [react()],
  // Mismo alias que tsconfig.json (paths) y vitest.config.ts.
  resolve: { alias: { "@dominio": fileURLToPath(new URL("../../packages/dominio", import.meta.url)) } },
  build: { outDir: "../../dist", emptyOutDir: true },
});
