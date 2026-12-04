import type { MetadataRoute } from "next";

// What the phone shows when the site is added to the home screen.
// The name and icon are plain on purpose: they must not reveal SafeVoice.
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Notes",
        short_name: "Notes",
        description: "Notes",
        lang: "en",
        start_url: "/start",
        scope: "/",
        display: "standalone",
        background_color: "#2f4858",
        theme_color: "#2f4858",
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            {
                src: "/icons/icon-maskable-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}