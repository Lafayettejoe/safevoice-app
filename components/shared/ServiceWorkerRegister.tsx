"use client";
// Starts the service worker. Needs the browser, so it runs on the client.

import { useEffect } from "react";

export function ServiceWorkerRegister() {
    useEffect(() => {
        if (process.env.NODE_ENV !== "production") return;
        if (!("serviceWorker" in navigator)) return;
        navigator.serviceWorker.register("/sw.js").catch(() => {
            // The site works the same without it.
        });
    }, []);

    return null;
}