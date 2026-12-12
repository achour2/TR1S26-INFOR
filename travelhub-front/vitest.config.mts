import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
  // Pas de dossier src/ : l'alias @ pointe vers la racine du projet
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
});
