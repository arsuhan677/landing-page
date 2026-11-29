"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Header } from "./Header";

const Footer = dynamic(() => import("./Footer").then((m) => m.Footer));
const WhatsAppBanner = dynamic(() => import("@/components/main/WhatsAppBanner").then((m) => m.WhatsAppBanner));
const WhatsAppFloatingButton = dynamic(() => import("@/components/main/WhatsAppFloatingButton").then((m) => m.WhatsAppFloatingButton));
const MobileMarquee = dynamic(() => import("@/components/main/MobileMarquee").then((m) => m.MobileMarquee));

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdmin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");
    
  const showBanner = 
    pathname === "/" || 
    pathname === "/shop" || 
    pathname?.startsWith("/product/");

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdmin && (
        <Suspense fallback={<header className="border-b border-border/20 bg-background/95 backdrop-blur-md sticky top-0 z-50"><div className="container-shop px-4 py-3 h-14 animate-pulse bg-muted/50 rounded-xl" /></header>}>
          <Header />
        </Suspense>
      )}
      <main className="flex-1">{children}</main>
      {!isAdmin && showBanner && <WhatsAppBanner />}
      {!isAdmin && <WhatsAppFloatingButton />}
      {!isAdmin && <Footer />}
      {!isAdmin && <MobileMarquee />}
    </div>
  );
}
// Force Next.js re-evaluation of layout after removing TopBar
