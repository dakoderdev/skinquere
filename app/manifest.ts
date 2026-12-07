import type { MetadataRoute } from "next"

// Hex versions of --background and sage-800; the manifest can't read CSS variables.
const BACKGROUND = "#f6fcf7"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "skinquere",
    short_name: "skinquere",
    description: "A daily skin log, product shelf and ingredient checker.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: BACKGROUND,
    theme_color: BACKGROUND,
    icons: [
      // The wordmark sits inside the centre 80%, so one image serves both purposes.
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
