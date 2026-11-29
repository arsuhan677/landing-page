"use client";

import React from "react";
import { HeroSplit } from "@/components/main/home/HeroSplit";
import { CheckoutSection } from "@/components/main/home/CheckoutSection";
import { ProductCard } from "@/components/main/products/ProductCard";
import { SliderSlide } from "@/hooks/useShopData";
import { useFeaturedProducts } from "@/hooks/useShopData";
import { useReviews } from "@/hooks/useShopData";

export function DefaultHomepage({
  initialSlides,
}: {
  initialSlides?: SliderSlide[];
}) {
  const { data: products = [], isLoading: productsLoading } =
    useFeaturedProducts();
  const { data: reviews = [], isLoading: reviewsLoading } = useReviews(true);

  const firstProduct = products[0];

  return (
    <>
      {/* Hero Section */}
      <HeroSplit initialSlides={initialSlides} />

      {/* Products Section - 1 product card on mobile 2, desktop 4 */}
      <section className="section-padding bg-secondary/50">
        <div className="container-shop">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
                Our Product
              </h2>
            </div>
          </div>
          {productsLoading ? (
            <div className="product-grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-product rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">
              কোনো পণ্য যোগ করা হয়নি
            </p>
          ) : (
            <div className="product-grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-3">
              {products.slice(0, 4).map((product) => (
                <div key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews Section */}
      {reviewsLoading ? null : (
        <section
          className="section-padding bg-muted/40 border-y border-border/50 text-foreground"
        >
          <div className="container-shop">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Our Customer Say
              </h2>
              <p className="text-muted-foreground mt-2 text-sm">
                Customer's Say
              </p>
            </div>
            {reviews.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">
                No Review Yet
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-background rounded-2xl p-6 border border-border/50 shadow-sm"
                  >
                    <p className="text-foreground/90 mb-4 leading-relaxed text-sm">
                      {review.text}
                    </p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm text-foreground/90">
                          {review.name}
                        </p>
                        <div className="flex gap-0.5 mt-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span
                              key={i}
                              className={`h-3.5 w-3.5 ${i < review.rating
                                ? "text-accent fill-accent"
                                : "text-muted"
                                }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString("bn-BD", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Checkout Section */}
      {firstProduct && (
        <CheckoutSection
          prefillProduct={{
            id: firstProduct.id,
            name: firstProduct.name,
            price: firstProduct.price,
            salePrice: firstProduct.sale_price,
            image: firstProduct.images[0] || "/placeholder.svg",
            quantity: 1,
            stock: firstProduct.stock || 10,
          }}
        />
      )}
      {!firstProduct && <CheckoutSection />}
    </>
  );
}
