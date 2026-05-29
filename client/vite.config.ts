import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      // Resolve the shared package to its TS source so Vite transpiles it.
      "@game/shared": fileURLToPath(new URL("../shared/src/index.ts", import.meta.url)),
    },
  },
});
