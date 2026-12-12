import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  // Modèle de rendu « classique » de l'App Router : une page qui lit les cookies (JWT)
  // est rendue côté serveur à chaque requête (SSR), une page sans donnée dynamique est
  // générée au build (SSG). C'est ce modèle qu'on justifie dans le rapport.
  cacheComponents: false,
  images: {
    // Images des voyages stockées dans Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
