import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://sherling1024.github.io",
  server: { host: true, port: 4321 },
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "always" },
});
