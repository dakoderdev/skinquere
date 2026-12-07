"use client"

import { useEffect } from "react"

/** Registers the offline service worker and asks the browser not to evict the on-device log. */
export function Pwa() {
  useEffect(() => {
    // Without this, the browser may clear IndexedDB under storage pressure, and the log with it.
    navigator.storage?.persist?.()

    // Dev builds change on every save; a caching worker there only serves stale code.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
  }, [])

  return null
}
