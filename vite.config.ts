import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  // Disable the optional inspector port probe for restricted/container environments.
  plugins: [react(), cloudflare({ inspectorPort: false })],
  server: { host: "localhost", port: 5173, strictPort: true },
  build: {
    sourcemap: false,
  },
});
