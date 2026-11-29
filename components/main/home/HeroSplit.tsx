"use client";

import { Button } from "@/components/ui/button";
import { SliderSlide, useSliderSlides } from "@/hooks/useShopData";
import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Shield, Truck, RotateCcw } from "lucide-react";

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
      <section className="relative overflow-hidden bg-neutral-900 py-12">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6">
          <p className="text-muted-foreground font-medium">
            Couldn&apos;t load the slider.{" "}
            {error instanceof Error ? error.message : ""}
          </p>
          <Button className="bg-amber-500 text-neutral-900 hover:bg-amber-400" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || isFetching) {
    return (
      <section className="w-full py-12">
        <div className="relative overflow-hidden w-full rounded-xl md:rounded-none aspect-[16/9] bg-neutral-800 animate-pulse">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500" />
            {isStuck && (
              <Button className="bg-amber-500 text-neutral-900 hover:bg-amber-400" onClick={() => refetch()}>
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
      <section className="relative overflow-hidden bg-neutral-900 py-12">
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-muted-foreground font-semibold">No slides configured</p>
        </div>
      </section>
    );
  }

  const slide = slides[currentSlide];

  const scrollToCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    const checkoutEl = document.getElementById("checkout");
    if (checkoutEl) {
      checkoutEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = "/checkout";
    }
  };

  // const features = [
  //   { icon: Sparkles, text: "Premium Quality" },
  //   { icon: Shield, text: "Secure Payment" },
  //   { icon: Truck, text: "Fast Delivery" },
  //   { icon: RotateCcw, text: "Easy Returns" },
  // ];

  const renderHeading = (heading: string) => {
    const words = heading.trim().split(/\s+/);
    if (words.length <= 1) return heading;
    const lastWord = words.pop();
    return (
      <>
        {words.join(" ")} <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent"> {lastWord}</span>
      </>
    );
  };

  return (
    <section className="relative w-full overflow-hidden bg-neutral-900 text-white py-16 md:py-24 lg:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-950 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />

      <div className="container-shop relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Image side - first on mobile, second on desktop */}
          <div className="relative aspect-square md:aspect-[4/3] lg:aspect-[5/4] w-full lg:order-2 order-1">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-transparent to-transparent rounded-3xl blur-3xl" />
            <div className="relative w-full h-full rounded-3xl overflow-hidden border border-neutral-800 bg-neutral-950 shadow-2xl">
              <Image
                src={slide.image || "/placeholder.svg"}
                alt={slide.heading || "Hero Product"}
                fill
                priority
                className="object-cover object-center transition-transform duration-[8000ms] ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg";
                }}
              />
            </div>

            {/* Floating badge on image */}
            <div className="absolute -bottom-6 -left-6 md:-bottom-8 md:-left-8 bg-amber-500 text-neutral-900 px-5 py-3 rounded-xl font-black text-lg shadow-xl animate-bounce-subtle">
              Up to 50% OFF
            </div>
          </div>

          {/* Content side - second on mobile, first on desktop */}
          <div className="flex flex-col justify-center lg:order-1 order-2 text-center lg:text-left pt-8 lg:pt-0">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-sm font-semibold mb-6 w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              Hot Sale
            </div>

            {/* Main Heading with gradient accent */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight leading-[1.05] mb-6">
              {slide.heading ? renderHeading(slide.heading) : "Discover Amazing Products"}
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-neutral-300 mb-10 max-w-xl leading-relaxed">
              {slide.text || "Explore our curated collection of premium products designed to elevate your lifestyle. Quality meets affordability."}
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Button
                onClick={scrollToCheckout}
                className="bg-amber-500 text-neutral-900 hover:bg-amber-400 px-8 py-6 font-extrabold text-base uppercase tracking-wider transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 w-full sm:w-auto flex items-center justify-center gap-2"
              >
                BUY NOW →
              </Button>
              <Button
                variant="outline"
                className="border-neutral-700 text-neutral-200 text-black hover:border-amber-500 hover:text-amber-400 hover:bg-neutral-800/50 px-8 py-6 font-bold text-base uppercase tracking-wider transition-all w-full sm:w-auto flex items-center justify-center gap-2"
              >
                EXPLORE FEATURES ▾
              </Button>
            </div>

            {/* Feature Icons Row */}
            {/* <div className="flex flex-wrap justify-center md:justify-start items-center gap-6 md:gap-8 pt-6 border-t border-neutral-800">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3 group">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-neutral-800 border border-neutral-700 group-hover:border-amber-500/50 group-hover:bg-amber-500/10 transition-all duration-300">
                    <feature.icon className="h-6 w-6 text-neutral-400 group-hover:text-amber-400 transition-colors duration-300" />
                  </div>
                  <span className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors duration-300 whitespace-nowrap">
                    {feature.text}
                  </span>
                </div>
              ))}
            </div> */}
          </div>
        </div>

        {/* Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-full bg-neutral-900/80 text-white backdrop-blur-md border border-neutral-700 flex items-center justify-center transition-all duration-300 hover:bg-amber-500 hover:border-amber-500 hover:text-neutral-900 shadow-xl cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-7 w-7 md:h-8 md:w-8" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-full bg-neutral-900/80 text-white backdrop-blur-md border border-neutral-700 flex items-center justify-center transition-all duration-300 hover:bg-amber-500 hover:border-amber-500 hover:text-neutral-900 shadow-xl cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-7 w-7 md:h-8 md:w-8" />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-2 rounded-full transition-all duration-500 cursor-pointer relative ${index === currentSlide ? "w-10 bg-amber-500 shadow-lg shadow-amber-500/50" : "w-3 bg-neutral-700 hover:bg-amber-500/50 hover:w-6"}`}
                aria-label={`Go to slide ${index + 1}`}
              >
                {index === currentSlide && (
                  <span className="absolute inset-0 bg-amber-500 rounded-full animate-ping opacity-50" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}