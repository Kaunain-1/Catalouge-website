import { defineConfig } from "vite";

// Frontend-only build: no backend, no API keys, no env secrets.
// All demo data persists in the browser via localStorage.
export default defineConfig({
  server: { port: 5174 },
  preview: { port: 4174 }
});
