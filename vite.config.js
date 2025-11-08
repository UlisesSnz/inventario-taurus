import { defineConfig } from "vite";

export default defineConfig({
  server: {
    historyApiFallback: true
  },
  resolve: {
    alias: {
      "@": "/src"
    }
  }
});
