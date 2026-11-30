import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// STATIC=1 baut eine reine Browser-Version (SPA) für GitHub Pages und die Android-App.
// Ohne STATIC bleibt alles wie bei Lovable (SSR).
const isStatic = process.env["STATIC"] === "1";
const base = process.env["BASE_PATH"] ?? "/";

export default defineConfig(
  isStatic
    ? {
        tanstackStart: {
          spa: { enabled: true },
        },
        vite: { base },
      }
    : {
        tanstackStart: {
          // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
          server: { entry: "server" },
        },
      },
);
