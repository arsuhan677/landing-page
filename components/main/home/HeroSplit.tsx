"use client";

import { Button } from "@/components/ui/button";
import { SliderSlide, useSliderSlides } from "@/hooks/useShopData";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function HeroSplit({ initialSlides }: { initialSlides?: SliderSlide[] }) {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSliderSlides(true, initialSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isStuck, setIsStuck] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const nextSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
  };

  useEffect(() => {
    if (!(isLoading || isFetching)) {
      setIsStuck(false);
      return;
    }
    const t = window.setTimeout(() => setIsStuck(true), 10000);
    return () => window.clearTimeout(t);
  }, [isLoading, isFetching]);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(nextSlide, 7000);
    return () => clearInterval(timer);
  }, [nextSlide, slides.length]);

  if (isError) {
    return (
      <section className="relative overflow-hidden bg-secondary py-12">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6">
          <p className="text-muted-foreground font-medium">
            Couldn&apos;t load the slider.{" "}
            {error instanceof Error ? error.message : ""}
          </p>
          <Button className="btn-accent" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || isFetching) {
    return (
      <section className="w-full py-12">
        <div className="relative overflow-hidden w-full rounded-xl md:rounded-none aspect-[16/9] bg-secondary animate-pulse">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent" />
            {isStuck && (
              <Button className="btn-accent" onClick={() => refetch()}>
                Loading too long — Retry
              </Button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative overflow-hidden bg-secondary py-12">
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-muted-foreground font-semibold">No slides configured</p>
        </div>
      </section>
    );
  }

  const slide = slides[currentSlide];
  const ctaTarget = slide.cta_link && slide.cta_link.trim() ? slide.cta_link.trim() : "/shop";

  const scrollToCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    const checkoutEl = document.getElementById("checkout");
    if (checkoutEl) {
      checkoutEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = "/checkout";
    }
  };

  return (
    <section className="w-full py-12 md:py-20">
      <div className="relative overflow-hidden group w-full" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
        <div className="container-shop">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Content side */}
            <div className="order-2 lg:order-{${
              currentSlide % 2 === 0 ? 1 : 2
            }} flex flex-col justify-center text-center lg:text-left">
              {slide.heading && (
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-foreground mb-4">
                  {slide.heading}
                </h1>
              )}
              {slide.text && (
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  {slide.text}
                </p>
              )}
              {slide.cta_text && (
                <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                  <Button
                    onClick={scrollToCheckout}
                    className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-3 font-bold text-sm uppercase tracking-wider transition-all shadow-lg hover:shadow-accent/20"
                  >
                    {slide.cta_text}
                  </Button>
                </div>
              )}
            </div>

            {/* Image side */}
            <div className="order-1 lg:order-{${
              currentSlide % 2 === 0 ? 2 : 1
            }} relative aspect-square lg:aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border border-border/60">
              <Image
                src={slide.image}
                alt={slide.heading || "Hero Banner"}
                fill
                priority
                className="w-full h-full object-cover transition-transform duration-[8000ms] ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>

          {/* Navigation Arrows */}
          {slides.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/30 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md cursor-pointer"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/30 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md cursor-pointer"
                aria-label="Next Slide"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Dot Indicators */}
          {slides.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${index === currentSlide ? "w-8 bg-accent" : "w-3 bg-white/50 hover:bg-white/80"}`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
