import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

const API = "http://localhost:5000";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": API },
  },
  // `pnpm preview` forwards the same addresses as vercel.json, so link previews
  // can be checked before deploying
  preview: {
    proxy: {
      "/api": API,
      "/sitemap.xml": API,
      "/rss.xml": API,
      "/post/": { target: API, rewrite: (path) => `/pages${path}` },
    },
  },
});
