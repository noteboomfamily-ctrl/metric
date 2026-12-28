import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Metric",
    short_name: "Metric",
    description: "Houd je sportactiviteiten bij en deel je voortgang met vrienden.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2f3f5",
    theme_color: "#fc4c02",
    lang: "nl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
