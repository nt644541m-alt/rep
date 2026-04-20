import { defineConfig } from "vite";
import fs from "node:fs";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

const projectRoot = fs.realpathSync(process.cwd());

export default defineConfig({
  root: projectRoot,
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      "@": path.resolve(projectRoot, "src"),
    },
  },

  server: {
    host: "127.0.0.1",
    port: 5173,
    fs: {
      strict: true,
      deny: [".env", ".env.*", "*.bak", "**/*.db", "**/*.sqlite", "data/**"],
    },
    proxy: {
      "/api": "http://localhost:5174",
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ["**/*.svg", "**/*.csv"],
});
