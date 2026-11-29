"use client";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useEffect } from "react";

export function DynamicFavicon() {
  const { data: storeSettings } = useStoreSettings();

  useEffect(() => {
    if (storeSettings?.store_favicon) {
      const faviconUrl = storeSettings.store_favicon;

      // Update main favicon
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = faviconUrl;

      // Update apple touch icon
      let appleLink = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement | null;
      if (!appleLink) {
        appleLink = document.createElement("link");
        appleLink.rel = "apple-touch-icon";
        document.head.appendChild(appleLink);
      }
      appleLink.href = faviconUrl;

      // Update shortcut icon (for older browsers)
      let shortcutLink = document.querySelector("link[rel='shortcut icon']") as HTMLLinkElement | null;
      if (!shortcutLink) {
        shortcutLink = document.createElement("link");
        shortcutLink.rel = "shortcut icon";
        document.head.appendChild(shortcutLink);
      }
      shortcutLink.href = faviconUrl;
    }
  }, [storeSettings?.store_favicon]);

  return null;
}
