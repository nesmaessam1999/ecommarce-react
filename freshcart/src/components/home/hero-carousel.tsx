"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type TransitionEvent,
} from "react";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";

const heroImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=85";

const slides = [
  {
    description: "Get 20% off your first order",
    primaryLabel: "Shop Now",
    primaryHref: "/products",
    secondaryLabel: "View Deals",
    secondaryHref: "#shop-by-category",
    title: "Fresh Products Delivered to your Door",
  },
  {
    description: "Fresh from farm to your table",
    primaryLabel: "Shop Now",
    primaryHref: "/products",
    secondaryLabel: "Learn More",
    secondaryHref: "#shop-by-category",
    title: "Premium Quality Guaranteed",
  },
  {
    description: "Same day delivery available",
    primaryLabel: "Order Now",
    primaryHref: "/products",
    secondaryLabel: "Delivery Info",
    secondaryHref: "#store-benefits",
    title: "Fast & Free Delivery",
  },
];

const slideDuration = 300;
const swipeThreshold = 5;

export function HeroCarousel() {
  const [trackIndex, setTrackIndex] = useState(1);
  const [dragOffset, setDragOffset] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const isAnimatingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startedAt: number;
    isDragging: boolean;
  } | null>(null);
  const activeSlide = (trackIndex + slides.length - 1) % slides.length;
  const renderedSlides = [
    { slide: slides[slides.length - 1], key: "clone-last", sourceIndex: -1 },
    ...slides.map((slide, sourceIndex) => ({
      slide,
      key: slide.title,
      sourceIndex,
    })),
    { slide: slides[0], key: "clone-first", sourceIndex: slides.length },
  ];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setHasEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function moveSlide(direction: -1 | 1) {
    if (isAnimatingRef.current || dragRef.current) return;

    isAnimatingRef.current = true;
    setTrackIndex((current) => current + direction);
  }

  function showPreviousSlide() {
    moveSlide(-1);
  }

  function showNextSlide() {
    moveSlide(1);
  }

  function goToSlide(targetIndex: number) {
    if (targetIndex === activeSlide || isAnimatingRef.current) return;

    moveSlide(targetIndex === (activeSlide + 1) % slides.length ? 1 : -1);
  }

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") {
      return;
    }

    if (trackIndex === 0 || trackIndex === slides.length + 1) {
      setTransitionEnabled(false);
      setTrackIndex(trackIndex === 0 ? slides.length : 1);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setTransitionEnabled(true);
          isAnimatingRef.current = false;
        });
      });
      return;
    }

    isAnimatingRef.current = false;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (isAnimatingRef.current || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("a, button")) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startedAt: performance.now(),
      isDragging: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setTransitionEnabled(false);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const offsetX = event.clientX - drag.startX;
    const offsetY = event.clientY - drag.startY;
    if (
      Math.abs(offsetX) < swipeThreshold &&
      Math.abs(offsetY) < swipeThreshold
    ) {
      return;
    }

    const angle =
      (Math.atan2(Math.abs(offsetY), Math.abs(offsetX)) * 180) / Math.PI;
    if (angle > 45) {
      dragRef.current = null;
      setTransitionEnabled(true);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      return;
    }

    drag.isDragging = true;
    event.preventDefault();
    setDragOffset(offsetX);
  }

  function finishPointerDrag(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const offsetX = event.clientX - drag.startX;
    const duration = performance.now() - drag.startedAt;
    const width = event.currentTarget.getBoundingClientRect().width;
    const isShortSwipe = duration < slideDuration;
    const shouldChangeSlide =
      !cancelled &&
      drag.isDragging &&
      Math.abs(offsetX) > swipeThreshold &&
      (isShortSwipe || Math.abs(offsetX) >= width * 0.5);

    dragRef.current = null;
    setDragOffset(0);
    setTransitionEnabled(true);

    if (shouldChangeSlide) {
      suppressClickRef.current = true;
      isAnimatingRef.current = true;
      setTrackIndex((current) => current + (offsetX < 0 ? 1 : -1));
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) return;

    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  return (
    <section
      aria-label="FreshCart highlights"
      aria-roledescription="carousel"
      className="relative h-[400px] overflow-hidden bg-navy-900"
    >
      <div
        className="absolute inset-0 overflow-hidden touch-pan-y"
        onClickCapture={handleClickCapture}
        onPointerCancel={(event) => finishPointerDrag(event, true)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishPointerDrag(event)}
      >
        <div
          className="flex h-full w-full"
          onTransitionEnd={handleTransitionEnd}
          style={{
            transform: `translate3d(calc(-${trackIndex * 100}% + ${dragOffset}px), 0, 0)`,
            transition: transitionEnabled
              ? `transform ${slideDuration}ms ease`
              : "none",
          }}
        >
          {renderedSlides.map(({ slide, key, sourceIndex }, index) => {
            const isActive = index === trackIndex;

            return (
              <div
                aria-hidden={!isActive}
                aria-roledescription="slide"
                className="relative h-full w-full shrink-0"
                inert={!isActive}
                key={key}
              >
                <Image
                  alt=""
                  className="object-cover"
                  draggable={false}
                  fetchPriority={sourceIndex === 0 ? "high" : "auto"}
                  fill
                  sizes="100vw"
                  src={heroImage}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-600/90 via-brand-600/70 to-brand-600/40" />
                <Container className="relative z-10 flex h-full items-center md:px-20 lg:px-24">
                  <div aria-live={isActive ? "polite" : "off"} className="max-w-2xl">
                    <div
                      className={`transition-all duration-[600ms] ease-out ${
                        hasEntered
                          ? "translate-y-0 opacity-100"
                          : "translate-y-5 opacity-0"
                      }`}
                    >
                      <h1 className="max-w-xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                        {slide.title}
                      </h1>
                      <p className="mt-4 text-lg font-medium text-white sm:text-2xl">
                        {slide.description}
                      </p>
                    </div>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-base font-semibold text-brand-700 shadow-sm transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-700"
                        href={slide.primaryHref}
                      >
                        {slide.primaryLabel}
                        <Icon className="h-4 w-4" name="arrow-right" />
                      </Link>
                      <Link
                        className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/60 bg-white/10 px-6 text-base font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-700"
                        href={slide.secondaryHref}
                      >
                        {slide.secondaryLabel}
                      </Link>
                    </div>
                  </div>
                </Container>
              </div>
            );
          })}
        </div>
      </div>

      <button
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-600 shadow-lg transition hover:scale-105 hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
        onClick={showPreviousSlide}
        type="button"
      >
        <Icon className="h-6 w-6" name="arrow-left" />
      </button>
      <button
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-600 shadow-lg transition hover:scale-105 hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
        onClick={showNextSlide}
        type="button"
      >
        <Icon className="h-6 w-6" name="arrow-right" />
      </button>

      <div
        aria-label="Choose a slide"
        className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2"
        role="group"
      >
        {slides.map((slide, index) => (
          <button
            aria-current={index === activeSlide ? "true" : undefined}
            aria-label={`Go to slide ${index + 1}: ${slide.title}`}
            className={`h-2.5 rounded-full transition-all ${
              index === activeSlide ? "w-8 bg-white" : "w-2.5 bg-white/60"
            }`}
            key={slide.title}
            onClick={() => goToSlide(index)}
            type="button"
          />
        ))}
      </div>
    </section>
  );
}
