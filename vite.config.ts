import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

// Repo is `solochess.github.io` (user site) => served from the domain root, base "/".
export default defineConfig({
  plugins: [solid()],
});
