
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/TailorMate/",

  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: ["favicon.ico"],

      manifest: {
        name: "TailorMate",
        short_name: "TailorMate",
        description: "Tailoring Shop Management App",

        theme_color: "#101010",
        background_color: "#101010",
        display: "standalone",
        orientation: "portrait",

        start_url: "/TailorMate/",
        scope: "/TailorMate/",

        icons: [
          {
            src: "/TailorMate/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/TailorMate/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },

      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ],
});
