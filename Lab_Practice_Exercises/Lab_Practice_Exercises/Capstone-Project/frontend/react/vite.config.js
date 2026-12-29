import { defineConfig } from "vite";
export default defineConfig({
  server: {
    port: 5174,
    proxy: {
      "/api": {
        target: process.env.API_URL || "http://127.0.0.1:5173",
        rewrite: path => process.env.DIRECT ? path.replace(/^\/api/,"") : path
      }
    }
  }
});
