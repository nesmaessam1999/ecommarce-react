"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddToCartButton,
  WishlistButton,
} from "@/components/commerce/product-actions";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import { ShopProductCard } from "@/components/products/shop-product-card";
import type { HomeProduct, ProductReview } from "@/lib/home-data";

type ProductTab = "details" | "reviews" | "shipping";

const keyFeatures = [
  "Premium Quality Product",
  "100% Authentic Guarantee",
  "Fast & Secure Packaging",
  "Quality Tested",
];

const shippingDetails = [
  "Free shipping on orders over $50",
  "Standard delivery: 3-5 business days",
  "Express delivery available (1-2 business days)",
  "Track your order in real-time",
];

const returnDetails = [
  "30-day hassle-free returns",
  "Full refund or exchange available",
  "Free return shipping on defective items",
  "Easy online return process",
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(price);
}

function formatTotalPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function formatReviewDate(value?: string) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(date);
}

function RatingStars({ rating }: { rating: number }) {
  const filledStars = Math.round(rating);

  return (
    <span aria-hidden="true" className="flex items-center gap-0.5 text-amber-400">
      {Array.from({ length: 5 }, (_, index) => (
        <Icon
          className="h-4 w-4"
          fill={index < filledStars ? "currentColor" : "none"}
          key={index}
          name="star"
          strokeWidth={1.4}
        />
      ))}
    </span>
  );
}

function getRatingBreakdown(reviews: ProductReview[]) {
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter(
      (review) => Math.round(review.rating) === stars,
    ).length;

    return {
      count,
      percentage:
        reviews.length > 0
          ? Math.round((count / reviews.length) * 100)
          : 0,
      stars,
    };
  });
}

function ProductReviewCard({ review }: { review: ProductReview }) {
  const date = formatReviewDate(review.createdAt);
  const comment = review.review?.trim();

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold text-slate-900">
            {review.userName || "Anonymous"}
          </h4>
          {date ? <p className="mt-1 text-xs text-slate-500">{date}</p> : null}
        </div>
        <span
          aria-label={`${review.rating} out of 5 stars`}
          className="inline-flex"
          role="img"
        >
          <RatingStars rating={review.rating} />
        </span>
      </div>
      {comment ? (
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
          {comment}
        </p>
      ) : null}
    </article>
  );
}

export function ProductDetailsClient({
  product,
  relatedProducts,
}: {
  product: HomeProduct;
  relatedProducts: HomeProduct[];
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState<ProductTab>("details");
  const relatedProductsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { addToCart, cartHydrated } = useWishlistCart();
  const unitPrice = product.priceAfterDiscount ?? product.price;
  const hasDiscount = unitPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - unitPrice) / product.price) * 100)
    : 0;
  const stockQuantity =
    typeof product.quantity === "number" ? Math.max(0, product.quantity) : null;
  const maxQuantity = stockQuantity ?? Number.MAX_SAFE_INTEGER;
  const outOfStock = stockQuantity === 0;
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.imageCover];
  const activeImage = productImages[selectedImage] ?? product.imageCover;
  const reviews = product.reviews ?? [];
  const ratingBreakdown = getRatingBreakdown(reviews);

  function changeQuantity(value: number) {
    setQuantity(Math.max(1, Math.min(maxQuantity || 1, value)));
  }

  function buyNow() {
    if (outOfStock) {
      return;
    }

    addToCart(product, quantity);
    router.push("/cart");
  }

  function scrollRelatedProducts(direction: -1 | 1) {
    const track = relatedProductsRef.current;
    if (!track) {
      return;
    }

    track.scrollBy({
      behavior: "smooth",
      left: direction * track.clientWidth,
    });
  }

  const tabs: { id: ProductTab; label: string; icon: "sparkles" | "star" | "truck" }[] =
    [
      { id: "details", label: "Product Details", icon: "sparkles" },
      {
        id: "reviews",
        label: `Reviews (${product.ratingsQuantity})`,
        icon: "star",
      },
      { id: "shipping", label: "Shipping & Returns", icon: "truck" },
    ];

  return (
    <main className="flex-1 bg-gray-50/50 py-6 sm:py-8">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500"
        >
          <Link className="transition-colors hover:text-brand-700" href="/">
            Home
          </Link>
          <span aria-hidden="true">›</span>
          <Link
            className="transition-colors hover:text-brand-700"
            href={`/products?category=${encodeURIComponent(product.categoryId)}`}
          >
            {product.categoryName}
          </Link>
          {product.subcategoryName ? (
            <>
              <span aria-hidden="true">›</span>
              {product.subcategoryId ? (
                <Link
                  className="transition-colors hover:text-brand-700"
                  href={`/products?subcategory=${encodeURIComponent(product.subcategoryId)}`}
                >
                  {product.subcategoryName}
                </Link>
              ) : (
                <span>{product.subcategoryName}</span>
              )}
            </>
          ) : null}
          <span aria-hidden="true">›</span>
          <span
            aria-current="page"
            className="max-w-56 truncate font-medium text-slate-700"
          >
            {product.title}
          </span>
        </nav>

        <section className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="min-w-0">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
              <Image
                alt={product.title}
                className="object-contain p-5 sm:p-8"
                fill
                preload={selectedImage === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                src={activeImage}
              />
              {productImages.length > 1 ? (
                <div
                  aria-label="Product image slides"
                  className="absolute inset-x-0 bottom-3 flex justify-center gap-2"
                >
                  {productImages.map((image, index) => (
                    <button
                      aria-label={`Go to Slide ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`h-2.5 w-2.5 rounded-full border border-slate-300 transition-colors ${
                        selectedImage === index
                          ? "border-brand-700 bg-brand-700"
                          : "bg-white/90 hover:bg-brand-100"
                      }`}
                      key={`${image}-${index}`}
                      onClick={() => setSelectedImage(index)}
                      type="button"
                    />
                  ))}
                </div>
              ) : null}
            </div>

            {productImages.length > 1 ? (
              <nav
                aria-label="Thumbnail Navigation"
                className="mt-3 flex gap-3 overflow-x-auto pb-1"
              >
                {productImages.map((image, index) => (
                  <button
                    aria-label={`Go to Slide ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition-colors sm:h-24 sm:w-24 ${
                      selectedImage === index
                        ? "border-brand-600"
                        : "border-slate-200 hover:border-brand-300"
                    }`}
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    type="button"
                  >
                    <Image
                      alt=""
                      className="object-contain p-1"
                      fill
                      sizes="96px"
                      src={image}
                    />
                  </button>
                ))}
              </nav>
            ) : null}
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                href={`/products?category=${encodeURIComponent(product.categoryId)}`}
              >
                {product.categoryName}
              </Link>
              {product.brandName ? (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {product.brandName}
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span
                aria-label={`${product.ratingsAverage.toFixed(1)} out of 5 stars`}
                role="img"
              >
                <RatingStars rating={product.ratingsAverage} />
              </span>
              <span>
                {product.ratingsAverage.toFixed(1)} ({product.ratingsQuantity}{" "}
                reviews)
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-2xl font-bold text-slate-900">
                {formatPrice(unitPrice)} EGP
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(product.price)} EGP
                  </span>
                  <span className="rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-600">
                    Save {discountPercent}%
                  </span>
                </>
              ) : null}
            </div>

            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  outOfStock
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    outOfStock ? "bg-red-500" : "bg-emerald-500"
                  }`}
                />
                {outOfStock ? "Out of Stock" : "In Stock"}
              </span>
            </div>

            {product.description ? (
              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                {product.description}
              </p>
            ) : null}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  className="text-sm font-semibold text-slate-900"
                  htmlFor="product-quantity"
                >
                  Quantity
                </label>
                {stockQuantity !== null ? (
                  <span className="text-xs text-slate-500">
                    {formatPrice(stockQuantity)} available
                  </span>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-lg border border-slate-200">
                  <button
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-l-lg text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => changeQuantity(quantity - 1)}
                    type="button"
                  >
                    <Icon className="h-4 w-4" name="minus" />
                  </button>
                  <input
                    aria-label="Quantity"
                    className="h-10 w-14 border-x border-slate-200 text-center text-sm font-semibold text-slate-900 outline-none disabled:bg-slate-50"
                    disabled={outOfStock}
                    id="product-quantity"
                    max={stockQuantity ?? undefined}
                    min={1}
                    onChange={(event) => {
                      const nextQuantity = Number.parseInt(
                        event.currentTarget.value,
                        10,
                      );
                      if (Number.isFinite(nextQuantity)) {
                        changeQuantity(nextQuantity);
                      }
                    }}
                    type="number"
                    value={quantity}
                  />
                  <button
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-r-lg text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={quantity >= maxQuantity || outOfStock}
                    onClick={() => changeQuantity(quantity + 1)}
                    type="button"
                  >
                    <Icon className="h-4 w-4" name="plus" />
                  </button>
                </div>
                <p className="text-sm text-slate-600">
                  Total Price:{" "}
                  <strong className="font-semibold text-slate-900">
                    {formatTotalPrice(unitPrice * quantity)} EGP
                  </strong>
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <AddToCartButton
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                label="Add to Cart"
                product={product}
                quantity={quantity}
              />
              <button
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-brand-600 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!cartHydrated || outOfStock}
                onClick={buyNow}
                type="button"
              >
                Buy Now
                <Icon className="h-4 w-4" name="arrow-right" />
              </button>
              <WishlistButton
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
                product={product}
                showLabel
              />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5">
              {[
                {
                  description: "Orders over $50",
                  icon: "truck" as const,
                  title: "Free Delivery",
                },
                {
                  description: "Money back",
                  icon: "return" as const,
                  title: "30 Days Return",
                },
                {
                  description: "100% Protected",
                  icon: "shield" as const,
                  title: "Secure Payment",
                },
              ].map((benefit) => (
                <div
                  className="flex flex-col items-center text-center"
                  key={benefit.title}
                >
                  <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-brand-700">
                    <Icon className="h-4 w-4" name={benefit.icon} />
                  </span>
                  <h2 className="text-xs font-semibold text-slate-900">
                    {benefit.title}
                  </h2>
                  <p className="mt-1 text-[11px] leading-4 text-slate-500">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="Product information"
          className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div
            aria-label="Product information sections"
            className="flex overflow-x-auto border-b border-slate-200"
            role="tablist"
          >
            {tabs.map((tab) => (
              <button
                aria-controls="product-information-panel"
                aria-selected={activeTab === tab.id}
                className={`inline-flex min-h-14 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors sm:px-6 ${
                  activeTab === tab.id
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
                id={`product-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                type="button"
              >
                <Icon className="h-4 w-4" name={tab.icon} />
                {tab.label}
              </button>
            ))}
          </div>

          <div
            aria-labelledby={`product-tab-${activeTab}`}
            className="p-4 sm:p-6"
            id="product-information-panel"
            role="tabpanel"
          >
            {activeTab === "details" ? (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    About this Product
                  </h2>
                  {product.description ? (
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {product.description}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <section>
                    <h3 className="text-base font-semibold text-slate-900">
                      Product Information
                    </h3>
                    <dl className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-100">
                      {[
                        { label: "Category", value: product.categoryName },
                        ...(product.subcategoryName
                          ? [
                              {
                                label: "Subcategory",
                                value: product.subcategoryName,
                              },
                            ]
                          : []),
                        ...(product.brandName
                          ? [{ label: "Brand", value: product.brandName }]
                          : []),
                        ...(typeof product.sold === "number"
                          ? [
                              {
                                label: "Items Sold",
                                value: `${formatPrice(product.sold)}+ sold`,
                              },
                            ]
                          : []),
                      ].map((item) => (
                        <div
                          className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                          key={item.label}
                        >
                          <dt className="text-slate-500">{item.label}</dt>
                          <dd className="text-right font-medium text-slate-900">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section>
                    <h3 className="text-base font-semibold text-slate-900">
                      Key Features
                    </h3>
                    <ul className="mt-3 space-y-3">
                      {keyFeatures.map((feature) => (
                        <li
                          className="flex items-center gap-2 text-sm text-slate-600"
                          key={feature}
                        >
                          <Icon
                            className="h-4 w-4 shrink-0 text-brand-600"
                            name="shield"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            ) : null}

            {activeTab === "reviews" ? (
              <div className="grid gap-6 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,2fr)]">
                <section
                  aria-label="Review rating summary"
                  className="rounded-xl bg-slate-50 p-4 sm:p-5"
                >
                  <div className="text-4xl font-bold text-slate-900">
                    {product.ratingsAverage.toFixed(1)}
                  </div>
                  <span
                    aria-label={`${product.ratingsAverage.toFixed(1)} out of 5 stars`}
                    className="mt-2 inline-flex"
                    role="img"
                  >
                    <RatingStars rating={product.ratingsAverage} />
                  </span>
                  <p className="mt-2 text-sm text-slate-600">
                    Based on {product.ratingsQuantity} reviews
                  </p>

                  {reviews.length > 0 ? (
                    <div className="mt-5 space-y-3">
                      {ratingBreakdown.map((item) => (
                        <div
                          className="grid grid-cols-[48px_1fr_42px] items-center gap-2 text-xs text-slate-600"
                          key={item.stars}
                        >
                          <span>{item.stars} star</span>
                          <span
                            aria-label={`${item.percentage}% of reviews are ${item.stars} stars`}
                            className="h-2 overflow-hidden rounded-full bg-slate-200"
                            role="img"
                          >
                            <span
                              className="block h-full rounded-full bg-amber-400"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </span>
                          <span className="text-right">{item.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>

                <section>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Customer Reviews
                    </h2>
                    <button
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 disabled:cursor-not-allowed disabled:opacity-70"
                      disabled
                      title="Review submission is not available in the current API integration"
                      type="button"
                    >
                      Write a Review
                    </button>
                  </div>
                  {reviews.length > 0 ? (
                    <div className="space-y-3">
                      {reviews.map((review) => (
                        <ProductReviewCard key={review.id} review={review} />
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      Customer reviews will be displayed here.
                    </p>
                  )}
                </section>
              </div>
            ) : null}

            {activeTab === "shipping" ? (
              <div className="space-y-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-5 w-5 text-brand-600"
                        name="truck"
                      />
                      <h2 className="font-semibold text-slate-900">
                        Shipping Information
                      </h2>
                    </div>
                    <ul className="mt-4 space-y-3">
                      {shippingDetails.map((detail) => (
                        <li
                          className="flex gap-2 text-sm text-slate-600"
                          key={detail}
                        >
                          <Icon
                            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                            name="truck"
                          />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-5 w-5 text-brand-600"
                        name="return"
                      />
                      <h2 className="font-semibold text-slate-900">
                        Returns &amp; Refunds
                      </h2>
                    </div>
                    <ul className="mt-4 space-y-3">
                      {returnDetails.map((detail) => (
                        <li
                          className="flex gap-2 text-sm text-slate-600"
                          key={detail}
                        >
                          <Icon
                            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                            name="return"
                          />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <section className="rounded-xl bg-emerald-50 p-4 sm:p-5">
                  <h2 className="font-semibold text-slate-900">
                    Buyer Protection Guarantee
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Get a full refund if your order doesn&apos;t arrive or isn&apos;t
                    as described. We ensure your shopping experience is safe and
                    secure.
                  </p>
                </section>
              </div>
            ) : null}
          </div>
        </section>

        {relatedProducts.length > 0 ? (
          <section aria-label="Related products" className="mt-10">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                You May Also Like
              </h2>
              {relatedProducts.length > 4 ? (
                <div className="flex gap-2">
                  <button
                    aria-label="Previous related products"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-700"
                    onClick={() => scrollRelatedProducts(-1)}
                    type="button"
                  >
                    <Icon className="h-4 w-4" name="arrow-left" />
                    <span>Previous</span>
                  </button>
                  <button
                    aria-label="Next related products"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-700"
                    onClick={() => scrollRelatedProducts(1)}
                    type="button"
                  >
                    <span>Next</span>
                    <Icon className="h-4 w-4" name="arrow-right" />
                  </button>
                </div>
              ) : null}
            </div>
            <div
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
              ref={relatedProductsRef}
            >
              {relatedProducts.map((relatedProduct) => (
                <div
                  className="w-[82%] shrink-0 snap-start sm:w-[47%] md:w-[31%] xl:w-[23.5%]"
                  key={relatedProduct.id}
                >
                  <ShopProductCard product={relatedProduct} />
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </main>
  );
}
