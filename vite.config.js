import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  // relative base: the built site works at any address, including user.github.io/repo-name/
  base: "./",
  plugins: [react()],
  server: { port: 5173 },
  build: {
    chunkSizeWarningLimit: 800, // three.js loads only on booking-3d.html
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        booking3d: resolve(import.meta.dirname, "booking-3d.html")
      }
    }
  }
});
