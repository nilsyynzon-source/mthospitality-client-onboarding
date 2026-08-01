import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

// Builds the React journey bundles into dist/_app/, kept separate from the
// plain static output scripts/build.mjs writes into the rest of dist/.
// base:"/_app/" so the emitted asset URLs are absolute and work when the
// bundle is loaded from any page path (owner reports live at
// /<slug>-<suffix>/, not at the site root). manifest:true lets build.mjs
// look up the hashed filenames for each entry to inject <script>/<link> tags.
export default defineConfig({
  plugins: [react()],
  base: "/_app/",
  build: {
    outDir: "dist/_app",
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      input: {
        owner: r("app/entry-owner.jsx"),
        training: r("app/entry-training.jsx"),
      },
    },
  },
});
