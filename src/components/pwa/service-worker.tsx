"use client";

import { useEffect } from "react";

export function ServiceWorker() {
  useEffect(() => {
    // En desarrollo el cache estorba: solo en producción.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {});
  }, []);
  return null;
}
