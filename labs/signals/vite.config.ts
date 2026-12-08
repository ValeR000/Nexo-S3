import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Laboratorio aislado del paso 23: signals frente a useReducer + Context.
export default defineConfig({
  plugins: [react()],
  // Mismo alias que tsconfig.app.json, labs/vite y vitest.config.ts: reutiliza resumirEquipo y Heroe.
  resolve: { alias: { "@dominio": fileURLToPath(new URL("../../packages/dominio", import.meta.url)) } },
});
