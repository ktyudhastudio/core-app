import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  optimizeDeps: {
    include: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "react/compiler-runtime"],
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@components": src("components"),
      "@context": src("context"),
      "@constants": src("constants"),
      "@helpers": src("helpers"),
      "@hooks": src("hooks"),
      "@layouts": src("layouts"),
      "@lib": src("lib"),
      "@modules": src("modules"),
      "@pages": src("pages"),
      "@routes": src("routes"),
      "@services": src("services"),
      "@store": src("store"),
      "@styles": src("styles"),
      "@assets": src("assets"),
      "@": src(""),
    },
  },
});
