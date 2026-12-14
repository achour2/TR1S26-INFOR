import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  // une page qui lit les cookies (JWT)
  // est rendue côté serveur à chaque requête (SSR), une page sans donnée dynamique est
  // générée au build (SSG). C'est ce modèle qu'on justifie dans le rapport.
  cacheComponents: false,
    images: {
    // Images des voyages stockées dans Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
    // En local, ce réseau passe par NAT64 (64:ff9b::/96), que l'optimiseur prend pour une IP privée.
    // On désactive l'optimisation en développement seulement ; Vercel garde l'optimisation.
    unoptimized: process.env.NODE_ENV === "development",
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
