"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Search, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback, useEffect, useRef } from "react";

export function Header() {
  const { totalItems } = useCart();
  const { t } = useSiteSettings();
  const { data: storeSettings, isLoading: isSettingsLoading } =
    useStoreSettings();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchVal, setSearchVal] = useState(searchParams.get("search") || "");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isMobileSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isMobileSearchOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileSearchOpen) {
        setIsMobileSearchOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobileSearchOpen]);

  const storeName = storeSettings?.store_name || "LO";
  const storeLogo = storeSettings?.store_logo || "";
  const whatsappNumber = storeSettings?.whatsapp_number || "";

  const updateSearchParam = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        params.set("search", value.trim());
      } else {
        params.delete("search");
      }
      router.push(`/shop?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchVal(value);
    updateSearchParam(value);
  };

  const handleClearSearch = () => {
    setSearchVal("");
    updateSearchParam("");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      updateSearchParam(searchVal.trim());
    } else {
      updateSearchParam("");
    }
  };

  return (
    <header className="border-b border-border/20 bg-background/95 backdrop-blur-md sticky top-0 z-50">
      <div className="container-shop px-4 py-1.5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Logo (Left) */}
          <div className="flex-shrink-0 order-1 md:order-1">
            <Link href="/" className="flex items-center group">
              {isSettingsLoading ? (
                <div className="w-32 h-10 bg-muted/65 animate-pulse rounded-xl" />
              ) : storeLogo ? (
                <Image
                  src={storeLogo}
                  alt={storeName}
                  height={40}
                  width={140}
                  style={{ width: "auto" }}
                  className="h-18 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <span className="text-2xl font-black tracking-tight text-foreground">
                  {storeName}
                </span>
              )}
            </Link>
          </div>

          {/* Nav Links (Desktop) - Between Logo and Search */}
          <nav className="hidden md:flex items-center gap-6 order-3 md:order-2 text-lg font-medium text-foreground/80">
            <Link
              href="/"
              className={`px-2 py-1.5 rounded-md transition-colors ${pathname === "/"
                ? "bg-accent text-accent-foreground font-bold"
                : "hover:text-foreground hover:bg-secondary/40"
                }`}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className={`px-2 py-1.5 rounded-md transition-colors ${pathname === "/shop"
                ? "bg-accent text-accent-foreground font-bold"
                : "hover:text-foreground hover:bg-secondary/40"
                }`}
            >
              Shop
            </Link>
          </nav>

          {/* Center Search Bar - Desktop visible, Mobile toggle */}
          <div className="w-full md:w-1/2 lg:w-2/3 max-w-xl order-2 md:order-3 flex justify-center md:justify-start relative">
            {/* Mobile Search Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="md:hidden flex items-center justify-center h-9 w-9 rounded-xl hover:bg-secondary text-foreground hover:text-accent transition-colors cursor-pointer"
              aria-label="Search"
              aria-expanded={isMobileSearchOpen}
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Mobile Search Dropdown */}
            {isMobileSearchOpen && (
              <div className="md:hidden absolute top-full left-0 right-0 z-50 bg-background border-b border-border/20 shadow-lg animate-in slide-in-from-top-2 duration-200">
                <form
                  onSubmit={handleSearchSubmit}
                  className="p-4 space-y-3"
                >
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      placeholder={t("nav.searchProducts") || "অনুসন্ধান..."}
                      value={searchVal}
                      onChange={handleSearchChange}
                      className="w-full h-12 pl-10 pr-10 text-base bg-background border border-border/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all placeholder:text-muted-foreground"
                      autoFocus
                    />
                    {searchVal && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                        aria-label="Clear search"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 bg-accent text-accent-foreground font-medium rounded-lg hover:bg-accent/90 transition-colors"
                  >
                    Search
                  </button>
                </form>
              </div>
            )}

            {/* Desktop Search Bar */}
            <div className="hidden md:block w-full">
              <form
                onSubmit={handleSearchSubmit}
                className="w-full relative"
              >
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="search"
                  placeholder={t("nav.searchProducts") || "অনুসন্ধান..."}
                  value={searchVal}
                  onChange={handleSearchChange}
                  className="w-full h-10 md:h-13 pl-10 pr-10 md:pr-12 text-sm md:text-base bg-background border border-border/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all placeholder:text-muted-foreground"
                />
                {searchVal && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 md:right-3 h-7 md:h-9 px-3 md:px-4 bg-accent text-accent-foreground text-xs md:text-sm font-medium rounded-lg hover:bg-accent/90 transition-colors"
                  aria-label="Search"
                >
                  Search
                </button>
              </form>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-6 order-4 md:order-4 shrink-0">
            {/* WhatsApp */}
            {/* {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex items-center justify-center h-9 w-9 rounded-xl bg-[#25D366] text-white hover:bg-[#22B55A] transition-colors cursor-pointer"
                title="WhatsApp"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.543 4.36a12 12 0 0 0-3.282.405c-2.676 0-4.956 2.17-5.482 4.854a19 19 0 0 0-.31 5.595c.307 1.063.769 2.107 1.406 3.047.708 1.042 1.489 1.997 2.273 2.868 1.425 1.581 2.837 3.268 4.375 4.895.639.675 1.195 1.323 1.787 1.936a20 20 0 0 0 2.438 1.678 19 19 0 0 0 2.628 1.395c.914.442 1.842.859 2.767 1.253.896.383 1.773.782 2.678 1.133a11 11 0 0 0 2.719.691c1.113.245 2.213.366 3.304.367h.01c4.321 0 7.255-1.919 8.9-4.243a19.3 19.3 0 0 0 1.639-6.34c-.181-1.548-1-2.951-2.218-3.96a18.8 18.8 0 0 0-2.934-2.017c-1.733-.993-3.574-1.923-5.394-2.864a18 18 0 0 0-4.559-2.266c-1.532-.744-3.1-1.454-4.658-2.141-1.61-.712-3.272-1.391-4.982-2-.78-.27-1.592-.529-2.402-.784a15 15 0 0 0-2.4-.373c-.958-.261-1.95-.462-2.94-.724-.992-.263-1.99-.532-3.02-.793-.869-.218-1.753-.427-2.664-.641-.91-.217-1.836-.43-2.792-.639-.884-.2-1.774-.39-2.675-.584-.959-.19-1.937-.369-2.93-.549-.9-.161-1.81-.313-2.73-.46-.84-.142-1.692-.27-2.542-.402-.788-.122-1.576-.242-2.379-.353-.784-.102-1.573-.193-2.362-.284-.762-.082-1.52-.162-2.279-.232-.702-.06-1.4-.113-2.1-.163a23 23 0 0 0-1.933-.1c-.6-.03-1.2-.047-1.8-.06-.561-.011-1.128-.011-1.695-.02h-.009c-2.369 0-3.293.52-3.293 2.437 0 1.1.499 2.101 1.442 2.748.706.489 1.427.98 2.148 1.481 1.086.73 2.188 1.446 3.277 2.176 1.32.868 2.629 1.737 3.947 2.608a25 25 0 0 0 4.821 3.173c1.328.847 2.658 1.694 3.977 2.546a17 17 0 0 0 3.249 2.167c1.099.737 2.207 1.474 3.295 2.216a18 18 0 0 0 2.72 1.85c.886.62 1.776 1.239 2.661 1.867a16 16 0 0 0 2.523 1.761c.846.606 1.69 1.228 2.53 1.836a18 18 0 0 0 2.451 1.8c.816.611 1.632 1.225 2.443 1.837.81.607 1.621 1.226 2.422 1.838.79.599 1.59 1.19 2.37 1.789.764.582 1.52 1.171 2.272 1.749.742.572 1.481 1.141 2.202 1.717a13 13 0 0 0 2.169 1.746c.699.562 1.397 1.126 2.087 1.68a17 17 0 0 0 2.057 1.685c.66.552 1.318 1.104 1.971 1.655a19 19 0 0 0 1.95 1.636c.634.544 1.269 1.091 1.899 1.637a17 17 0 0 0 1.882 1.621c.61.532 1.228 1.066 1.831 1.596c.601.53 1.198 1.053 1.792 1.576c.579.523 1.157 1.039 1.729 1.556c.56.512 1..." />
                </svg>
              </a>
            )} */}

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex items-center justify-center h-9 w-9 rounded-xl hover:bg-secondary text-foreground hover:text-accent transition-colors cursor-pointer"
              title="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground shadow-xs">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Shop Now Button */}
            {user ? (
              <Link
                href="/shop"
                className="bg-accent text-accent-foreground px-4 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap"
              >
                Shop Now
              </Link>
            ) : (
              <Link
                href="/shop"
                className="bg-accent text-accent-foreground px-4 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap"
              >
                Shop Now
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}