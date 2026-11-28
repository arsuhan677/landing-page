"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Search, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function Header() {
  const { totalItems } = useCart();
  const { t } = useSiteSettings();
  const { data: storeSettings, isLoading: isSettingsLoading } =
    useStoreSettings();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [searchVal, setSearchVal] = useState("");

  const storeName = storeSettings?.store_name || "LO";
  const storeLogo = storeSettings?.store_logo || "";
  const whatsappNumber = storeSettings?.whatsapp_number || "";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal("");
    } else {
      router.push("/shop");
    }
  };

  return (
    <header className="border-b border-border/20 bg-background/95 backdrop-blur-md sticky top-0 z-50">
      <div className="container-shop px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo (Left) */}
          <div className="flex-shrink-0">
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
                  className="h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <span className="text-2xl font-black tracking-tight text-foreground">
                  {storeName}
                </span>
              )}
            </Link>
          </div>

          {/* Simple Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/80">
            <Link
              href="/"
              className={`px-2 py-1.5 rounded-md transition-colors ${
                pathname === "/"
                  ? "bg-accent text-accent-foreground font-bold"
                  : "hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className={`px-2 py-1.5 rounded-md transition-colors ${
                pathname === "/shop"
                  ? "bg-accent text-accent-foreground font-bold"
                  : "hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              Shop
            </Link>
          </nav>

          {/* Center Search Bar */}
          <div className="hidden md:flex-1 max-w-2xl">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center border border-border/80 rounded-xl bg-background/80 backdrop-blur-sm focus-within:border-accent focus-within:shadow-lg transition-all"
            >
              <Search className="h-4 w-4 text-muted-foreground ml-3" />
              <input
                type="search"
                placeholder={t("nav.searchProducts") || "অনুসন্ধান..."}
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full bg-transparent border-none outline-none px-4 py-2 text-sm text-foreground placeholder-text-muted-foreground"
              />
              <button
                type="submit"
                className="bg-accent text-accent-foreground px-5 py-2 rounded-r-xl font-medium hover:bg-accent/90 transition-colors"
              >
                Search
              </button>
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* WhatsApp */}
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex items-center justify-center h-9 w-9 rounded-xl bg-[#25D366] text-white hover:bg-[#22B55A] transition-colors cursor-pointer"
                title="WhatsApp"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M20.543 4.36a12 12 0 0 0-3.282.405c-2.676 0-4.956 2.17-5.482 4.854a19 19 0 0 0-.31 5.595c.307 1.063.769 2.107 1.406 3.047.708 1.042 1.489 1.997 2.273 2.868 1.425 1.581 2.837 3.268 4.375 4.895.639.675 1.195 1.323 1.787 1.936a20 20 0 0 0 2.438 1.678 19 19 0 0 0 2.628 1.395c.914.442 1.842.859 2.767 1.253.896.383 1.773.782 2.678 1.133a11 11 0 0 0 2.719.691c1.113.245 2.213.366 3.304.367h.01c4.321 0 7.255-1.919 8.9-4.243a19.3 19.3 0 0 0 1.639-6.34c-.181-1.548-1-2.951-2.218-3.96a18.8 18.8 0 0 0-2.934-2.017c-1.733-.993-3.574-1.923-5.394-2.864a18 18 0 0 0-4.559-2.266c-1.532-.744-3.1-1.454-4.658-2.141-1.61-.712-3.272-1.391-4.982-2-.78-.27-1.592-.529-2.402-.784a15 15 0 0 0-2.4-.373c-.958-.261-1.95-.462-2.94-.724-.992-.263-1.99-.532-3.02-.793-.869-.218-1.753-.427-2.664-.641-.91-.217-1.836-.43-2.792-.639-.884-.2-1.774-.39-2.675-.584-.959-.19-1.937-.369-2.93-.549-.9-.161-1.81-.313-2.73-.46-.84-.142-1.692-.27-2.542-.402-.788-.122-1.576-.242-2.379-.353-.784-.102-1.573-.193-2.362-.284-.762-.082-1.52-.162-2.279-.232-.702-.06-1.4-.113-2.1-.163a23 23 0 0 0-1.933-.1c-.6-.03-1.2-.047-1.8-.06-.561-.011-1.128-.011-1.695-.02h-.009c-2.369 0-3.293.52-3.293 2.437 0 1.1.499 2.101 1.442 2.748.706.489 1.427.98 2.148 1.481 1.086.73 2.188 1.446 3.277 2.176 1.32.868 2.629 1.737 3.947 2.608a25 25 0 0 0 4.821 3.173c1.328.847 2.658 1.694 3.977 2.546a17 17 0 0 0 3.249 2.167c1.099.737 2.207 1.474 3.295 2.216a18 18 0 0 0 2.72 1.85c.886.62 1.776 1.239 2.661 1.867a16 16 0 0 0 2.523 1.761c.846.606 1.69 1.228 2.53 1.836a18 18 0 0 0 2.451 1.8c.816.611 1.632 1.225 2.443 1.837.81.607 1.621 1.226 2.422 1.838.79.599 1.59 1.19 2.37 1.789.764.582 1.52 1.171 2.272 1.749.742.572 1.481 1.141 2.202 1.717a13 13 0 0 0 2.169 1.746c.699.562 1.397 1.126 2.087 1.68a17 17 0 0 0 2.057 1.685c.66.552 1.318 1.104 1.971 1.655a19 19 0 0 0 1.95 1.636c.634.544 1.269 1.091 1.899 1.637a17 17 0 0 0 1.882 1.621c.61.532 1.228 1.066 1.831 1.596c.601.53 1.198 1.053 1.792 1.576c.579.523 1.157 1.039 1.729 1.556c.56.512 1.126 1.017 1.684 1.528c.546.508 1.09 1.005 1.63 1.515c.538.51 1.075 1.01 1.608 1.507c.516.496 1.03.994 1.544 1.486c.495.486.985.971 1.473 1.455c.487.476.974.951 1.454 1.425c.475.471.947.942 1.416 1.414c.45.45.926.926 1.37 1.369c.43.43.866.861 1.289 1.284c.42.42.84.836 1.254 1.24c.4.4.801.801 1.195 1.194c.376.375.751.749 1.123 1.12c.355.355.708.708 1.059 1.057c.334.334.668.667.997.995c.312.311.625.621.932.926c.287.286.575.57.856.852c.265.271.531.54.787.805c.24.252.481.501.715.752c.223.248.444.492.656.737c.201.229.4.465.595.698c.186.221.374.439.556.657c.171.206.341.412.497.611c.153.189.305.377.446.562c.139.178.276.354.405.534c.125.165.25.328.373.49c.109.157.218.312.324.463c.089.125.176.249.261.369c.071.106.14.213.207.315c.056.095.11.188.163.282c.046.081.091.161.134.239c.029.065.058.131.085.198c.013.032.027.064.039.097h.01c0 .02 0 .05.01.07h.01c.01.03.02.06.02.1v.01c0 .01.01.03.01.04.01.03.01.06.02.09v.01c0 .01 0 .02.01.03h.01c.01 0 .02.01.02.02.03.04.05.08.08.12.02.02.04.05.06.07l.01.01c.04.04.07.08.11.11.01.01.02.02.02.03.03.03.06.06.09.09.03.03.07.05.1.08.02.02.05.04.07.06.03.03.06.07.09.1.01.01.02.02.03.03q.135.135.27.27c.02.02.05.04.07.06.05.05.09.1.14.14.02.02.04.04.06.06.05.05.1.1.15.15.01.01.03.03.04.04.06.06.11.12.17.18.02.02.04.04.05.05.06.06.13.12.19.19.02.02.03.03.05.05.07.07.14.14.21.21.02.02.04.04.06.06.07.07.15.14.22.22.02.02.04.04.06.06.08.08.16.16.24.24q.03.03.06.06c.07.07.14.14.21.21.03.03.05.05.08.08.08.08.16.16.24.24.02.02.05.05.07.07.09.09.17.18.26.26.01.01.03.03.04.04.09.09.18.18.27.27.01.01.02.02.04.04.1.1.19.19.28.29q.03.03.06.06c.1.1.19.19.29.29.01.01.03.03.04.04.1.1.21.21.31.31q.03.03.06.06c.11.11.22.22.33.33.01.01.03.03.04.04.12.12.23.23.34.34q.03.03.06.06c.13.13.25.25.38.38q.03.03.06.06c.14.14.29.29.43.43.01.01.03.03.05.05.15.15.3.3.45.45q.03.03.06.06c.16.16.32.32.48.48q.03.03.06.06c.17.17.34.34.51.51q.03.03.06.06c.18.18.36.36.54.54q.03.03.06.06c.19.19.38.38.58.58q.03.03.06.06c.2.2.41.41.62.62q.03.03.06.06c.21.21.42.42.64.64q.03.03.06.06c.22.22.44.44.66.66q.03.03.06.06c.23.23.46.46.7.7q.03.03.06.06c.24.24.49.49.73.73q.03.03.06.06c.25.25.51.51.76.76q.03.03.06.06c.26.26.52.52.78.78q.03.03.06.06c.27.27.54.54.81.81q.03.03.06.06c.28.28.56.56.85.85q.03.03.06.06c.3.3.59.59.89.89q.03.03.06.06c.32.32.64.64.96.96q.03.03.06.06c.33.33.67.67 1 1q.03.03.06.06c.35.35.69.69 1.04 1.04q.03.03.06.06c.36.36.72.72 1.08 1.08q.03.03.06.06c.38.38.75.75 1.13 1.13q.03.03.06.06c.39.39.78.78 1.17 1.17q.03.03.06.06c.41.41.81.81 1.22 1.22q.03.03.06.06c.42.42.84.84 1.26 1.26q.03.03.06.06c.44.44.88.88 1.32 1.32q.03.03.06.06c.45.45.9.9 1.35 1.35q.03.03.06.06c.47.47.93.93 1.4 1.4q.03.03.06.06c.48.48.96.96 1.44 1.44q.03.03.06.06c.5.5 1 1 1.5 1.5q.03.03.06.06c.52.52 1.03 1.03 1.55 1.55q.03.03.06.06c.53.53 1.06 1.06 1.59 1.59q.03.03.06.06c.55.55 1.09 1.09 1.64 1.64q.03.03.06.06c.57.57 1.13 1.13 1.7 1.7q.03.03.06.06c.58.58 1.16 1.16 1.74 1.74q.03.03.06.06c.6.6 1.2 1.2 1.8 1.8q.03.03.06.06c.62.62 1.24 1.24 1.86 1.86q.03.03.06.06c.63.63 1.27 1.27 1.9 1.9q.03.03.06.06c.65.65 1.3 1.3 1.95 1.95q.03.03.06.06c.66.66 1.33 1.33 2 2q.03.03.06.06c.68.68 1.35 1.35 2.03 2.03q.03.03.06.06c.7.7 1.39 1.39 2.09 2.09q.03.03.06.06c.72.72 1.43 1.43 2.15 2.15q.03.03.06.06c.73.73 1.46 1.46 2.19 2.19q.03.03.06.06c.75.75 1.5 1.5 2.25 2.25q.03.03.06.06c.76.76 1.53 1.53 2.3 2.3q.03.03.06.06c.78.78 1.56 1.56 2.34 2.34q.03.03.06.06c.8.8 1.6 1.6 2.4 2.4q.03.03.06.06c.81.81 1.63 1.63 2.44 2.44q.03.03.06.06c.83.83 1.66 1.66 2.49 2.49q.03.03.06.06c.85.85 1.7 1.7 2.55 2.55q.03.03.06.06c.86.86 1.72 1.72 2.58 2.58q.03.03.06.06c.88.88 1.75 1.75 2.63 2.63q.03.03.06.06c.9.9 1.8 1.8 2.7 2.7q.03.03.06.06c.91.91 1.82 1.82 2.73 2.73q.03.03.06.06c.93.93 1.85 1.85 2.78 2.78q.03.03.06.06c.95.95 1.9 1.9 2.85 2.85q.03.03.06.06c.96.96 1.93 1.93 2.89 2.89q.03.03.06.06c.98.98 1.96 1.96 2.94 2.94q.03.03.06.06c1 1 2 2 3 3z"
                  />
                </svg>
              </a>
            )}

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

            {/* Admin / Login */}
            {user ? (
              <Link
                href="/admin"
                className="bg-accent text-accent-foreground px-4 py-2 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap"
              >
                Admin Panel
              </Link>
            ) : (
              <Link
                href="/admin/login"
                className="bg-accent text-accent-foreground px-4 py-2 rounded-xl font-extrabold text-xs uppercase tracking-wider hover:bg-accent/90 transition-colors whitespace-nowrap"
              >
                Admin Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
