import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://sherling1024.github.io",
  server: { host: true, port: 4321 },
  build: { format: "directory", inlineStylesheets: "always" },
});
