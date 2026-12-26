import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CineVault — Movie & Series Tracker",
    short_name: "CineVault",
    description:
      "Personal movie, web series, TV show & anime tracker synced across Android and Windows.",
    start_url: "/",
    display: "standalone",
    background_color: "#08080c",
    theme_color: "#7c3aed",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
