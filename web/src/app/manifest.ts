import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Metric",
    short_name: "Metric",
    description: "Houd je sportactiviteiten bij en deel je voortgang met vrienden.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0c0e11",
    theme_color: "#ffd60a",
    lang: "nl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
