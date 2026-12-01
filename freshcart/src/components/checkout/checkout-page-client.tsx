"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import { Icon } from "@/components/shared/icon";
import { Loading } from "@/components/ui/loading";

const FREE_SHIPPING_THRESHOLD = 500;

function getUnitPrice(price: number, discountedPrice?: number) {
  return discountedPrice ?? price;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(price);
}

function CheckoutPanelHeader({
  children,
  description,
  icon,
}: {
  children: string;
  description: string;
  icon: "cart" | "lock" | "map-pin";
}) {
  return (
    <header className="bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-4 text-white">
      <div className="flex items-center gap-2.5">
        <Icon className="h-5 w-5" name={icon} />
        <h2 className="text-base font-bold">{children}</h2>
      </div>
      <p className="mt-1 text-xs text-white/90">{description}</p>
    </header>
  );
}

export function CheckoutPageClient() {
  const { cart, cartCount, cartError, cartHydrated, retryCartSync } =
    useWishlistCart();
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online">("cash");
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!cartHydrated) {
    return (
      <main className="flex-1 bg-gray-50/50 py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {cartError ? (
            <div className="rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm" role="alert">
              <p className="text-sm leading-6 text-red-700">{cartError}</p>
              <button
                className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                onClick={retryCartSync}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : (
            <Loading label="Loading your checkout..." />
          )}
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="flex-1 bg-gray-50/50 py-12">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="text-2xl font-bold text-navy-900">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Add items to your cart before checking out.
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            href="/cart"
          >
            Back to Cart
          </Link>
        </div>
      </main>
    );
  }

  const subtotal = cart.reduce(
    (total, line) =>
      total +
      getUnitPrice(line.product.price, line.product.priceAfterDiscount) *
        line.quantity,
    0,
  );
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrderError(null);
    setOrderNotice(null);

    const formData = new FormData(event.currentTarget);
    const shippingAddress = {
      city: String(formData.get("city") ?? "").trim(),
      details: String(formData.get("streetAddress") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
    };

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/commerce/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod, shippingAddress }),
        cache: "no-store",
      });
      const payload: unknown = await response.json();
      if (!response.ok || typeof payload !== "object" || payload === null) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "message" in payload &&
          typeof payload.message === "string"
            ? payload.message
            : "Your order could not be submitted.";
        throw new Error(message);
      }

      if (
        paymentMethod === "online" &&
        "checkoutUrl" in payload &&
        typeof payload.checkoutUrl === "string"
      ) {
        window.location.assign(payload.checkoutUrl);
        return;
      }

      setOrderNotice("Your order was placed successfully.");
      retryCartSync();
    } catch (error) {
      setOrderError(
        error instanceof Error
          ? error.message
          : "Your order could not be submitted. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex-1 bg-gray-50/50 py-6 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs text-slate-500"
        >
          <Link className="hover:text-brand-700" href="/">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="hover:text-brand-700" href="/cart">
            Cart
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-navy-900">
            Checkout
          </span>
        </nav>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm">
              <svg
                aria-hidden="true"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect height="17" rx="2" width="18" x="3" y="4" />
                <path d="M7 8h10M7 12h10M7 16h6" />
              </svg>
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Complete Your Order
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Review your items and complete your purchase
              </p>
            </div>
          </div>
          <Link
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-800"
            href="/cart"
          >
            <Icon className="h-4 w-4" name="arrow-left" />
            Back to Cart
          </Link>
        </div>

        <form
          className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"
          onSubmit={handlePlaceOrder}
        >
          <div className="space-y-5">
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <CheckoutPanelHeader
                description="Where should we deliver your order?"
                icon="map-pin"
              >
                Shipping Address
              </CheckoutPanelHeader>
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3.5 text-blue-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold">
                    i
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      Delivery Information
                    </p>
                    <p className="mt-1 text-xs leading-5">
                      Please ensure your address is accurate for smooth delivery
                    </p>
                  </div>
                </div>

                <label className="block text-sm font-semibold text-slate-700">
                  City <span className="text-red-500">*</span>
                  <span className="mt-2 flex min-h-12 items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
                    <span className="text-slate-400" aria-hidden="true">▦</span>
                    <input
                      autoComplete="address-level2"
                      className="w-full bg-transparent text-sm font-normal text-navy-900 outline-none placeholder:text-slate-400"
                      name="city"
                      placeholder="e.g. Cairo, Alexandria, Giza"
                      required
                    />
                  </span>
                </label>

                <label className="block text-sm font-semibold text-slate-700">
                  Street Address <span className="text-red-500">*</span>
                  <span className="mt-2 flex min-h-20 items-start gap-2.5 rounded-lg border border-slate-200 px-3.5 py-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
                    <Icon
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                      name="map-pin"
                    />
                    <textarea
                      autoComplete="street-address"
                      className="min-h-10 w-full resize-y bg-transparent text-sm font-normal text-navy-900 outline-none placeholder:text-slate-400"
                      name="streetAddress"
                      placeholder="Street name, building number, floor, apartment..."
                      required
                      rows={2}
                    />
                  </span>
                </label>

                <label className="block text-sm font-semibold text-slate-700">
                  Phone Number <span className="text-red-500">*</span>
                  <span className="mt-2 flex min-h-12 items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
                    <Icon
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-slate-400"
                      name="phone"
                    />
                    <input
                      autoComplete="tel"
                      className="w-full bg-transparent text-sm font-normal text-navy-900 outline-none placeholder:text-slate-400"
                      inputMode="tel"
                      maxLength={11}
                      name="phone"
                      pattern="01[0125][0-9]{8}"
                      placeholder="01xxxxxxxxx"
                      required
                      title="Enter an 11-digit Egyptian mobile number."
                      type="tel"
                    />
                    <span className="shrink-0 text-[10px] font-normal text-slate-400">
                      Egyptian numbers only
                    </span>
                  </span>
                </label>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <CheckoutPanelHeader
                description="Choose how you'd like to pay"
                icon="lock"
              >
                Payment Method
              </CheckoutPanelHeader>
              <div className="space-y-3.5 p-5 sm:p-6">
                <label
                  className={`flex min-h-[76px] cursor-pointer items-center gap-3 rounded-lg border px-4 transition-colors ${
                    paymentMethod === "cash"
                      ? "border-emerald-400 bg-emerald-50/80"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect height="14" rx="2" width="20" x="2" y="5" />
                      <path d="M2 10h20m-15 5h4" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-navy-900">
                      Cash on Delivery
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Pay when your order arrives at your doorstep
                    </span>
                  </span>
                  <input
                    aria-label="Cash on Delivery"
                    checked={paymentMethod === "cash"}
                    className="h-5 w-5 accent-brand-600"
                    name="paymentMethod"
                    onChange={() => setPaymentMethod("cash")}
                    type="radio"
                    value="cash"
                  />
                </label>

                <label
                  className={`flex min-h-[76px] cursor-pointer items-center gap-3 rounded-lg border px-4 transition-colors ${
                    paymentMethod === "online"
                      ? "border-emerald-400 bg-emerald-50/80"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                    <svg
                      aria-hidden="true"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect height="14" rx="2" width="20" x="2" y="5" />
                      <path d="M2 10h20m-15 5h4" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-navy-900">
                      Pay Online
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Secure payment with Credit/Debit Card via Stripe
                    </span>
                    <span className="mt-1 flex gap-1 text-[9px] font-bold text-blue-700">
                      <span>VISA</span>
                      <span className="text-red-600">●</span>
                      <span>AMEX</span>
                    </span>
                  </span>
                  <input
                    aria-label="Pay Online with card"
                    checked={paymentMethod === "online"}
                    className="h-5 w-5 accent-brand-600"
                    name="paymentMethod"
                    onChange={() => setPaymentMethod("online")}
                    type="radio"
                    value="online"
                  />
                </label>

                <div className="flex items-center gap-3 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-emerald-700">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                    <Icon className="h-4 w-4" name="shield" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold">
                      Secure &amp; Encrypted
                    </span>
                    <span className="mt-1 block text-[11px]">
                      Your payment info is protected with 256-bit SSL encryption
                    </span>
                  </span>
                </div>
              </div>
            </section>
          </div>

          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <CheckoutPanelHeader
              description={`${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              icon="lock"
            >
              Order Summary
            </CheckoutPanelHeader>
            <div className="p-4 sm:p-5">
              <ul
                aria-label="Items in your order"
                className="max-h-52 space-y-2.5 overflow-y-auto pr-1"
              >
                {cart.map(({ product, quantity }) => {
                  const unitPrice = getUnitPrice(
                    product.price,
                    product.priceAfterDiscount,
                  );
                  return (
                    <li
                      className="flex min-h-[60px] items-center gap-2.5 rounded-lg bg-slate-50 p-2.5"
                      key={product.id}
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md border border-slate-100 bg-white">
                        <Image
                          alt=""
                          className="object-contain p-1"
                          fill
                          sizes="44px"
                          src={product.imageCover}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-700">
                          {product.title}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {quantity} × {formatPrice(unitPrice)} EGP
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-bold text-slate-700">
                        {formatPrice(quantity * unitPrice)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-3 space-y-3 border-t border-slate-100 pt-3 text-sm">
                <div className="flex items-center justify-between gap-3 text-slate-500">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-slate-700">
                    {formatPrice(subtotal)} EGP
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-slate-500">
                  <dt className="inline-flex items-center gap-1">
                    <Icon className="h-3 w-3" name="truck" />
                    Shipping
                  </dt>
                  <dd
                    className={`font-semibold ${
                      qualifiesForFreeShipping
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {qualifiesForFreeShipping ? "FREE" : "Calculated at checkout"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-xs font-bold text-navy-900">
                  <dt>Total</dt>
                  <dd className="text-brand-600">
                    {formatPrice(subtotal)}
                    <span className="ml-1 text-[9px] font-medium text-slate-500">
                      EGP
                    </span>
                  </dd>
                </div>
              </dl>

              <button
                aria-busy={isSubmitting}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-brand-700 px-4 text-sm font-bold text-white shadow-md shadow-brand-700/15 transition hover:from-brand-700 hover:to-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                disabled={isSubmitting}
                type="submit"
              >
                <Icon className="h-4 w-4" name="lock" />
                {isSubmitting
                  ? "Processing..."
                  : paymentMethod === "online"
                    ? "Proceed to Payment"
                    : "Place Order"}
              </button>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 border-t border-slate-100 pt-3 text-[10px] text-slate-500 sm:gap-3">
                <span className="inline-flex items-center gap-1">
                  <Icon className="h-2.5 w-2.5 text-emerald-600" name="shield" />
                  Secure
                </span>
                <span className="h-3 w-px bg-slate-200" />
                <span className="inline-flex items-center gap-1">
                  <Icon className="h-2.5 w-2.5 text-blue-600" name="truck" />
                  Fast Delivery
                </span>
                <span className="h-3 w-px bg-slate-200" />
                <span className="text-orange-500">■</span>
                Easy Returns
              </div>
            </div>
          </aside>
        </form>

        {orderError ? (
          <p
            aria-live="polite"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
            role="alert"
          >
            {orderError}
          </p>
        ) : null}
        {orderNotice ? (
          <p
            aria-live="polite"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800"
            role="status"
          >
            {orderNotice}
          </p>
        ) : null}
      </div>
    </main>
  );
}
