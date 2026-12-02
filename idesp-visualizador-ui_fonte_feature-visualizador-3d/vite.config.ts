import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import cesium from "vite-plugin-cesium";
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // vite-plugin-cesium copia os assets/workers/static do Cesium pra dist/cesium
  // e seta window.CESIUM_BASE_URL sozinho (relativo ao `base` abaixo) — troca o
  // hack manual que apontava pra dentro de node_modules (só funcionava em dev,
  // quebrava em build de produção porque node_modules não é servido).
  plugins: [react(), cesium()],
  base: "/mapas3d",
  envDir: resolve(__dirname), // This tells Vite where to look for .env files
  mode: mode, // This will be 'development', 'staging', or 'production'
}));
