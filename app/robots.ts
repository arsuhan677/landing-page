import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://landing-page-pi-three-32.vercel.app/";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/api/",
        "/checkout/",
        "/cart/",
        "/wishlist/",
        "/track-order/",
        "/order-success/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
