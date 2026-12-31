import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://portafolio-web-ashy-alpha.vercel.app",
  devToolbar: { enabled: false },
  prefetch: { prefetchAll: true },
  vite: { plugins: [tailwindcss()] },
});
