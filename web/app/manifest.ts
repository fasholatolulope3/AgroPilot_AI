import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FarmIQ — Intelligent Agricultural Assistant",
    short_name: "FarmIQ",
    description:
      "FarmIQ empowers farmers with AI-powered crop disease insights, agricultural intelligence, weather information and practical farming guidance.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9F5",
    theme_color: "#174C35",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
