"use client";

import { DynamicFavicon } from "@/components/DynamicFavIcon";
import { FacebookPixelProvider } from "@/components/FacebookPixelProvider";
import { ScrollToTop } from "@/components/ScrollToTop";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import { CheckoutProductProvider } from "@/contexts/CheckoutProductContext";
import { SiteSettingsProvider } from "@/contexts/SiteSettingsContext";
import { AuthProvider } from "@/hooks/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SiteSettingsProvider>
          <CartProvider>
            <CheckoutProductProvider>
              <TooltipProvider>
                <Toaster />
                <FacebookPixelProvider>
                  <ScrollToTop />
                  <DynamicFavicon />
                  {children}
                </FacebookPixelProvider>
              </TooltipProvider>
            </CheckoutProductProvider>
          </CartProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
