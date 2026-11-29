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

          {/* Right Actions - Mobile: Search, Cart, Shop Now | Desktop: Nav + Search */}
          <div className="flex items-center gap-2 md:gap-6 order-4 md:order-2 shrink-0">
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

            {/* Cart - visible on all screens */}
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

            {/* Shop Now Button - visible on all screens */}
            {user ? (
              <Link
                href="/shop"
                className="bg-accent text-accent-foreground px-4 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap hidden sm:block"
              >
                Shop Now
              </Link>
            ) : (
              <Link
                href="/shop"
                className="bg-accent text-accent-foreground px-4 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap hidden sm:block"
              >
                Shop Now
              </Link>
            )}

            {/* Mobile Shop Now (icon only) */}
            <Link
              href="/shop"
              className="md:hidden flex items-center justify-center h-9 w-9 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-colors cursor-pointer"
              title="Shop"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2h2m4 0h10a2 2 0 002-2v-7a2 2 0 00-2-2H9M9 19H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-4M9 19l-3-3m0 0l3-3m-3 3h12" />
              </svg>
            </Link>
          </div>

          {/* Nav Links (Desktop) + Center Search Bar */}
          <div className="w-full md:w-auto order-2 md:order-3 flex flex-col md:flex-row md:items-center gap-4 md:justify-between">
            {/* Nav Links (Desktop) */}
            <nav className="hidden md:flex items-center gap-6 text-lg font-medium text-foreground/80">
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

            {/* Center Search Bar - Desktop visible only */}
            <div className="w-full md:w-1/2 lg:w-2/3 max-w-xl flex justify-center md:justify-start">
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
          </div>
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      {isMobileSearchOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 z-50 bg-background border-b border-border/20 shadow-lg animate-in slide-in-from-top-2 duration-200 w-full">
          <form
            onSubmit={handleSearchSubmit}
            className="p-4 space-y-3 container-shop mx-auto"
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
    </header>
  );
}