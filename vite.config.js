import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Vite serves React on 5174 and forwards local API calls to Spring Boot on 8080.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      "/api": {
        target: "https://api.dukankhata.in",
        changeOrigin: true,
      },
    },
  },
});
