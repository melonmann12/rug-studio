import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SOOSHII",
    short_name: "SOOSHII",
    description: "Handmade rugs for expressive rooms.",
    start_url: "/",
    display: "standalone",
    background_color: "#3965e8",
    theme_color: "#3965e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
