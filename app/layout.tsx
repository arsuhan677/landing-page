// import { Providers } from "@/components/Providers";
// import { Layout } from "@/components/shared/Layout";
// import { createClient } from "@/utils/supabase/server";
// import type { Metadata, Viewport } from "next";
// import { unstable_cache } from "next/cache";
// import { Inter, Sora } from "next/font/google";
// import "./globals.css";

// const inter = Inter({
//   variable: "--font-inter",
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700"],
// });

// const sora = Sora({
//   variable: "--font-sora",
//   subsets: ["latin"],
//   weight: ["500", "600", "700", "800"],
// });

// const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://suyeb-online-sports.vercel.app";

// export const viewport: Viewport = {
//   themeColor: [
//     { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
//     { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
//   ],
//   width: "device-width",
//   initialScale: 1,
//   maximumScale: 5,
//   colorScheme: "light dark",
// };

// export const metadata: Metadata = {
//   metadataBase: new URL(siteUrl),
//   title: {
//     template: "%s | Suyeb Online Sports",
//     default: "Suyeb Online Sports | Premium Sports Gear, Clothing & Accessories",
//   },
//   description:
//     "Suyeb Online Sports is your ultimate online destination in Bangladesh for 100% authentic sports gear, custom jerseys, football kits, cricket equipment, athletic clothing, and fitness accessories. Fast nationwide shipping & best prices guaranteed.",
//   keywords: [
//     "Suyeb Online Sports",
//     "Suyeb Sports",
//     "Sports Shop Bangladesh",
//     "Online Sports Store BD",
//     "Custom Jersey Bangladesh",
//     "Football Jersey BD",
//     "Cricket Bats & Gear",
//     "Fitness Equipment Bangladesh",
//     "Athletic Wear BD",
//     "Gym Wear Bangladesh",
//     "Badminton Rackets BD",
//     "Sports Gear Shop",
//   ],
//   authors: [{ name: "Suyeb Online Sports", url: siteUrl }],
//   creator: "SoftZeniq IT",
//   publisher: "Suyeb Online Sports",
//   applicationName: "Suyeb Online Sports",
//   generator: "Next.js",
//   referrer: "origin-when-cross-origin",
//   category: "Sports & Recreation",
//   formatDetection: {
//     email: false,
//     address: false,
//     telephone: false,
//   },
//   alternates: {
//     canonical: "/",
//     languages: {
//       "en-US": "/",
//       "bn-BD": "/",
//     },
//   },
//   openGraph: {
//     title: "Suyeb Online Sports | Premium Sports Gear & Clothing",
//     description:
//       "Shop genuine sports equipment, custom team jerseys, athletic wear, and fitness accessories at Suyeb Online Sports. Fast nationwide shipping in Bangladesh.",
//     url: siteUrl,
//     siteName: "Suyeb Online Sports",
//     locale: "en_US",
//     alternateLocale: ["bn_BD"],
//     type: "website",
//     images: [
//       {
//         url: "/og-image.png",
//         width: 1200,
//         height: 630,
//         alt: "tech aa-standubail-thing",
//         type: "image/png",
//       },
//     ],
//   },
//   twitter: {
//     card: "summary_large_image",
//     title: "ashmatech mubail-stand",
//     description:
//       "Discover authentic sports gear, custom jerseys, cricket bats, football accessories, and athletic wear at Suyeb Online Sports.",
//     creator: "@suyebsports",
//     images: ["/og-image.png"],
//   },
//   robots: {
//     index: true,
//     follow: true,
//     nocache: false,
//     googleBot: {
//       index: true,
//       follow: true,
//       noimageindex: false,
//       "max-video-preview": -1,
//       "max-image-preview": "large",
//       "max-snippet": -1,
//     },
//   },
//   icons: {
//     icon: [
//       { url: "/favicon.ico" },
//       { url: "/icon.png", type: "image/png" },
//     ],
//     apple: [
//       { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
//     ],
//   },
//   verification: {
//     google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
//   },
// };

// // Helper function to convert hex color to HSL string
// function hexToHSL(hex: string): string {
//   if (!hex) return "";
//   hex = hex.replace(/^#/, "");
//   if (hex.length === 3) {
//     hex = hex.split("").map(char => char + char).join("");
//   }
//   const r = parseInt(hex.substring(0, 2), 16) / 255;
//   const g = parseInt(hex.substring(2, 4), 16) / 255;
//   const b = parseInt(hex.substring(4, 6), 16) / 255;

//   const max = Math.max(r, g, b);
//   const min = Math.min(r, g, b);
//   let h = 0;
//   let s = 0;
//   const l = (max + min) / 2;

//   if (max !== min) {
//     const d = max - min;
//     s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

//     switch (max) {
//       case r:
//         h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
//         break;
//       case g:
//         h = ((b - r) / d + 2) / 6;
//         break;
//       case b:
//         h = ((r - g) / d + 4) / 6;
//         break;
//     }
//   }

//   return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
// }

// // Returns HSL for white or black foreground based on hex luminance
// function getContrastForeground(hex: string): string {
//   if (!hex) return "0 0% 100%";
//   hex = hex.replace(/^#/, "");
//   if (hex.length === 3) {
//     hex = hex.split("").map(char => char + char).join("");
//   }
//   const r = parseInt(hex.substring(0, 2), 16) / 255;
//   const g = parseInt(hex.substring(2, 4), 16) / 255;
//   const b = parseInt(hex.substring(4, 6), 16) / 255;
//   const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
//   return luminance > 0.5 ? "220 20% 12%" : "0 0% 100%";
// }

// const defaultSettings = {
//   theme_accent_color: "#e85a4f",
//   brand_primary: "#1a1a2e",
//   brand_secondary: "#f0f0f0",
//   brand_accent: "#e85a4f",
//   brand_background: "#faf9f7",
//   brand_foreground: "#1a1a2e",
//   brand_muted: "#6b7280",
//   brand_border: "#e5e7eb",
//   brand_card: "#ffffff",
//   brand_radius: "0.5",
// };

// // Cache site settings at the Next.js data cache layer for 60 seconds.
// // This prevents hitting Supabase on every SSR render across all requests.
// const getCachedSiteSettings = unstable_cache(
//   async () => {
//     const supabase = createClient();
//     const { data: settings } = await supabase
//       .from("site_settings")
//       .select("*")
//       .eq("id", "global")
//       .maybeSingle();
//     return settings;
//   },
//   ["site_settings_global"],
//   { revalidate: 60, tags: ["site_settings"] },
// );

// export default async function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   let activeSettings = defaultSettings;

//   try {
//     const settings = await getCachedSiteSettings();

//     if (settings) {
//       activeSettings = {
//         theme_accent_color: settings.theme_accent_color || defaultSettings.theme_accent_color,
//         brand_primary: settings.brand_primary || defaultSettings.brand_primary,
//         brand_secondary: settings.brand_secondary || defaultSettings.brand_secondary,
//         brand_accent: settings.brand_accent || defaultSettings.brand_accent,
//         brand_background: settings.brand_background || defaultSettings.brand_background,
//         brand_foreground: settings.brand_foreground || defaultSettings.brand_foreground,
//         brand_muted: settings.brand_muted || defaultSettings.brand_muted,
//         brand_border: settings.brand_border || defaultSettings.brand_border,
//         brand_card: settings.brand_card || defaultSettings.brand_card,
//         brand_radius: settings.brand_radius || defaultSettings.brand_radius,
//       };
//     }
//   } catch (error) {
//     console.error("Failed to fetch site settings for SSR theme:", error);
//   }

//   const accentColor = activeSettings.brand_accent || activeSettings.theme_accent_color;
//   const accentHsl = hexToHSL(accentColor);
//   const primaryHsl = hexToHSL(activeSettings.brand_primary);
//   const secondaryHsl = hexToHSL(activeSettings.brand_secondary);
//   const backgroundHsl = hexToHSL(activeSettings.brand_background);
//   const foregroundHsl = hexToHSL(activeSettings.brand_foreground);
//   const mutedHsl = hexToHSL(activeSettings.brand_muted);
//   const borderHsl = hexToHSL(activeSettings.brand_border);
//   const cardHsl = hexToHSL(activeSettings.brand_card);

//   const cssVariables = `
//     :root {
//       --accent: ${accentHsl};
//       --ring: ${accentHsl};
//       --sidebar-ring: ${accentHsl};
//       --accent-foreground: ${getContrastForeground(accentColor)};
//       --gradient-accent: linear-gradient(135deg, hsl(${accentHsl}) 0%, hsl(${accentHsl}) 100%);
//       --primary: ${primaryHsl};
//       --sidebar-primary: ${primaryHsl};
//       --primary-foreground: ${getContrastForeground(activeSettings.brand_primary)};
//       --sidebar-primary-foreground: ${getContrastForeground(activeSettings.brand_primary)};
//       --secondary: ${secondaryHsl};
//       --sidebar-accent: ${secondaryHsl};
//       --secondary-foreground: ${getContrastForeground(activeSettings.brand_secondary)};
//       --background: ${backgroundHsl};
//       --sidebar-background: ${backgroundHsl};
//       --foreground: ${foregroundHsl};
//       --sidebar-foreground: ${foregroundHsl};
//       --muted-foreground: ${mutedHsl};
//       --border: ${borderHsl};
//       --input: ${borderHsl};
//       --sidebar-border: ${borderHsl};
//       --card: ${cardHsl};
//       --popover: ${cardHsl};
//       --card-foreground: ${getContrastForeground(activeSettings.brand_card)};
//       --popover-foreground: ${getContrastForeground(activeSettings.brand_card)};
//       --radius: ${activeSettings.brand_radius}rem;
//     }
//   `;

//   const jsonLdStore = {
//     "@context": "https://schema.org",
//     "@type": "SportsGoodsStore",
//     "name": "Suyeb Online Sports",
//     "alternateName": ["Suyeb Sports", "Suyeb E-Com"],
//     "url": siteUrl,
//     "logo": `${siteUrl}/logo.png`,
//     "description":
//       "Suyeb Online Sports is Bangladesh's premier online destination for authentic sports gear, team jerseys, cricket equipment, football accessories, and athletic wear.",
//     "priceRange": "৳",
//     "address": {
//       "@type": "PostalAddress",
//       "addressCountry": "BD",
//     },
//   };

//   const jsonLdWebSite = {
//     "@context": "https://schema.org",
//     "@type": "WebSite",
//     "name": "Suyeb Online Sports",
//     "url": siteUrl,
//     "potentialAction": {
//       "@type": "SearchAction",
//       "target": `${siteUrl}/shop?search={search_term_string}`,
//       "query-input": "required name=search_term_string",
//     },
//   };

//   return (
//     <html
//       lang="en"
//       className={`${inter.variable} ${sora.variable} h-full antialiased`}
//       data-scroll-behavior="smooth"
//       suppressHydrationWarning
//     >
//       <head>
//         <style dangerouslySetInnerHTML={{ __html: cssVariables }} />
//         <script
//           dangerouslySetInnerHTML={{
//             __html: `
//               try {
//                 const theme = localStorage.getItem('site-theme-colors');
//                 if (theme) {
//                   const colors = JSON.parse(theme);
//                   const root = document.documentElement;
//                   for (const [key, val] of Object.entries(colors)) {
//                     root.style.setProperty(key, val);
//                   }
//                 }
//               } catch (e) {}
//             `,
//           }}
//         />
//         <script
//           type="application/ld+json"
//           dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdStore) }}
//         />
//         <script
//           type="application/ld+json"
//           dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
//         />
//       </head>
//       <body className="min-h-full flex flex-col">
//         <Providers>
//           <Layout>{children}</Layout>
//         </Providers>
//       </body>
//     </html>
//   );
// }




import { Providers } from "@/components/Providers";
import { Layout } from "@/components/shared/Layout";
import { createClient } from "@/utils/supabase/server";
import type { Metadata, Viewport } from "next";
import { unstable_cache } from "next/cache";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ashmatech-pos.vercel.app";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    template: "%s | AshmaTech",
    default:
      "AshmaTech | Premium Gadgets & Mobile Accessories in Bangladesh",
  },

  description:
    "Shop premium gadgets, mobile stands, phone holders, smartphone accessories, desktop accessories, charging gadgets, and trending tech products at AshmaTech. Discover quality gadgets at affordable prices with nationwide delivery across Bangladesh.",

  keywords: [
    "AshmaTech",
    "AshmaTech Bangladesh",
    "AshmaTech Gadgets",
    "Gadget Shop Bangladesh",
    "Online Gadget Shop BD",
    "Gadgets Bangladesh",
    "Online Gadgets BD",
    "Mobile Accessories Bangladesh",
    "Mobile Accessories BD",
    "Mobile Stand",
    "Mobile Stand Bangladesh",
    "Mobile Stand BD",
    "Phone Stand",
    "Mobile Phone Stand",
    "Foldable Mobile Stand",
    "Adjustable Mobile Stand",
    "Desktop Mobile Stand",
    "Portable Mobile Stand",
    "Table Mobile Stand",
    "Universal Mobile Stand",
    "Phone Holder",
    "Mobile Holder Bangladesh",
    "Mobile Holder BD",
    "Universal Phone Holder",
    "Smartphone Holder",
    "Desk Phone Holder",
    "Car Phone Holder",
    "Mobile Gadgets BD",
    "Tech Gadgets Bangladesh",
    "Latest Gadgets BD",
    "Trending Gadgets Bangladesh",
    "Useful Gadgets",
    "Smart Gadgets",
    "Premium Gadgets",
    "Electronic Gadgets BD",
    "Electronics Accessories",
    "Smartphone Accessories",
    "Phone Accessories BD",
    "Premium Mobile Accessories",
    "Mobile Accessories Online",
    "Wireless Gadgets",
    "Bluetooth Accessories",
    "USB Accessories",
    "Charging Accessories",
    "Mobile Charging Stand",
    "Wireless Charger",
    "Fast Charging Accessories",
    "Laptop Accessories",
    "Computer Accessories",
    "Desktop Accessories",
    "Desk Setup Accessories",
    "Home Gadgets",
    "Smart Home Accessories",
    "Portable Electronics",
    "Tech Accessories",
    "Gaming Accessories",
    "LED Gadgets",
    "Mini Gadgets",
    "Innovative Gadgets",
    "Daily Use Gadgets",
    "Trending Tech Products",
    "Best Gadgets Online",
    "Affordable Gadgets BD",
    "Buy Gadgets Online Bangladesh",
    "Buy Mobile Stand Online",
    "Buy Mobile Accessories Online",
    "Best Mobile Accessories Shop BD",
    "Online Shopping Bangladesh",
    "Gadget Store BD",
    "Electronics Shop Bangladesh",
  ],

  authors: [{ name: "AshmaTech", url: siteUrl }],
  creator: "AshmaTech",
  publisher: "AshmaTech",
  applicationName: "AshmaTech",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  category: "Gadgets & Electronics",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  alternates: {
    canonical: "/",
    languages: {
      "en-BD": "/",
      "bn-BD": "/",
    },
  },

  openGraph: {
    title: "AshmaTech | Premium Gadgets & Mobile Accessories",
    description:
      "Discover premium mobile stands, phone holders, smart gadgets, and everyday tech accessories at AshmaTech. Order online with nationwide delivery across Bangladesh.",
    url: siteUrl,
    siteName: "AshmaTech",
    locale: "en_BD",
    alternateLocale: ["bn_BD"],
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AshmaTech Gadgets and Mobile Accessories",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "AshmaTech | Premium Gadgets & Accessories",
    description:
      "Shop mobile stands, phone holders, trending gadgets, and premium tech accessories at AshmaTech Bangladesh.",
    creator: "@ashmatech",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },

  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

function hexToHSL(hex: string): string {
  if (!hex) return "";

  hex = hex.replace(/^#/, "");

  if (hex.length === 3) {
    hex = hex.split("").map((char) => char + char).join("");
  }

  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function getContrastForeground(hex: string): string {
  if (!hex) return "0 0% 100%";

  hex = hex.replace(/^#/, "");

  if (hex.length === 3) {
    hex = hex.split("").map((char) => char + char).join("");
  }

  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  return luminance > 0.5 ? "220 20% 12%" : "0 0% 100%";
}

const defaultSettings = {
  theme_accent_color: "#e85a4f",
  brand_primary: "#1a1a2e",
  brand_secondary: "#f0f0f0",
  brand_accent: "#e85a4f",
  brand_background: "#faf9f7",
  brand_foreground: "#1a1a2e",
  brand_muted: "#6b7280",
  brand_border: "#e5e7eb",
  brand_card: "#ffffff",
  brand_radius: "0.5",
};

const getCachedSiteSettings = unstable_cache(
  async () => {
    const supabase = createClient();

    const { data: settings } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", "global")
      .maybeSingle();

    return settings;
  },
  ["site_settings_global"],
  { revalidate: 60, tags: ["site_settings"] }
);

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let activeSettings = defaultSettings;

  try {
    const settings = await getCachedSiteSettings();

    if (settings) {
      activeSettings = {
        theme_accent_color:
          settings.theme_accent_color || defaultSettings.theme_accent_color,
        brand_primary: settings.brand_primary || defaultSettings.brand_primary,
        brand_secondary:
          settings.brand_secondary || defaultSettings.brand_secondary,
        brand_accent: settings.brand_accent || defaultSettings.brand_accent,
        brand_background:
          settings.brand_background || defaultSettings.brand_background,
        brand_foreground:
          settings.brand_foreground || defaultSettings.brand_foreground,
        brand_muted: settings.brand_muted || defaultSettings.brand_muted,
        brand_border: settings.brand_border || defaultSettings.brand_border,
        brand_card: settings.brand_card || defaultSettings.brand_card,
        brand_radius: settings.brand_radius || defaultSettings.brand_radius,
      };
    }
  } catch (error) {
    console.error("Failed to fetch site settings for SSR theme:", error);
  }

  const accentColor =
    activeSettings.brand_accent || activeSettings.theme_accent_color;

  const accentHsl = hexToHSL(accentColor);
  const primaryHsl = hexToHSL(activeSettings.brand_primary);
  const secondaryHsl = hexToHSL(activeSettings.brand_secondary);
  const backgroundHsl = hexToHSL(activeSettings.brand_background);
  const foregroundHsl = hexToHSL(activeSettings.brand_foreground);
  const mutedHsl = hexToHSL(activeSettings.brand_muted);
  const borderHsl = hexToHSL(activeSettings.brand_border);
  const cardHsl = hexToHSL(activeSettings.brand_card);

  const cssVariables = `
    :root {
      --accent: ${accentHsl};
      --ring: ${accentHsl};
      --sidebar-ring: ${accentHsl};
      --accent-foreground: ${getContrastForeground(accentColor)};
      --gradient-accent: linear-gradient(135deg, hsl(${accentHsl}) 0%, hsl(${accentHsl}) 100%);
      --primary: ${primaryHsl};
      --sidebar-primary: ${primaryHsl};
      --primary-foreground: ${getContrastForeground(activeSettings.brand_primary)};
      --sidebar-primary-foreground: ${getContrastForeground(activeSettings.brand_primary)};
      --secondary: ${secondaryHsl};
      --sidebar-accent: ${secondaryHsl};
      --secondary-foreground: ${getContrastForeground(activeSettings.brand_secondary)};
      --background: ${backgroundHsl};
      --sidebar-background: ${backgroundHsl};
      --foreground: ${foregroundHsl};
      --sidebar-foreground: ${foregroundHsl};
      --muted-foreground: ${mutedHsl};
      --border: ${borderHsl};
      --input: ${borderHsl};
      --sidebar-border: ${borderHsl};
      --card: ${cardHsl};
      --popover: ${cardHsl};
      --card-foreground: ${getContrastForeground(activeSettings.brand_card)};
      --popover-foreground: ${getContrastForeground(activeSettings.brand_card)};
      --radius: ${activeSettings.brand_radius}rem;
    }
  `;

  const jsonLdStore = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "AshmaTech",
    alternateName: ["AshmaTech Gadgets", "AshmaTech Bangladesh"],
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    description:
      "AshmaTech is an online gadget store in Bangladesh offering premium mobile stands, phone holders, smartphone accessories, electronic gadgets, desktop accessories, and trending tech products.",
    priceRange: "৳",
    address: {
      "@type": "PostalAddress",
      addressCountry: "BD",
    },
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AshmaTech",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/shop?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${sora.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssVariables }} />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('site-theme-colors');
                if (theme) {
                  const colors = JSON.parse(theme);
                  const root = document.documentElement;
                  for (const [key, val] of Object.entries(colors)) {
                    root.style.setProperty(key, val);
                  }
                }
              } catch (e) {}
            `,
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdStore),
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdWebSite),
          }}
        />
      </head>

      <body className="min-h-full flex flex-col">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}

