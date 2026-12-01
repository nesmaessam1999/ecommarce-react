"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/commerce/confirmation-dialog";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import { Loading } from "@/components/ui/loading";
import type { HomeProduct } from "@/lib/home-data";

type ConfirmAction =
  | { kind: "clear" }
  | { kind: "remove"; productId: string; productTitle: string };

const FREE_SHIPPING_THRESHOLD = 500;

function getUnitPrice(product: HomeProduct) {
  return product.priceAfterDiscount ?? product.price;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(price);
}

function CartBreadcrumbs() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex items-center gap-2 text-sm text-slate-500"
    >
      <Link className="transition-colors hover:text-brand-700" href="/">
        Home
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page" className="font-medium text-slate-700">
        Shopping Cart
      </span>
    </nav>
  );
}

function EmptyCart() {
  return (
    <main className="flex-1 bg-gray-50/50">
      <Container className="flex min-h-[26rem] items-center justify-center py-16">
        <div className="max-w-lg text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Icon className="h-9 w-9" name="cart" />
          </span>
          <h1 className="mt-6 text-2xl font-bold text-navy-900">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Looks like you haven&apos;t added anything to your cart yet. Start
            exploring our products!
          </p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            href="/products"
          >
            Start Shopping
            <Icon className="h-4 w-4" name="arrow-right" />
          </Link>
        </div>
      </Container>
    </main>
  );
}

export function CartPageClient() {
  const { status: authStatus } = useAuth();
  const {
    cart,
    cartCount,
    cartError,
    cartHydrated,
    clearCart,
    removeFromCart,
    retryCartSync,
    setCartQuantity,
  } = useWishlistCart();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [promoNotice, setPromoNotice] = useState<string | null>(null);

  if (!cartHydrated) {
    return (
      <main className="flex-1 bg-gray-50/50">
        <Container className="py-16">
          {cartError ? (
            <div
              className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm"
              role="alert"
            >
              <p className="text-sm leading-6 text-red-700">{cartError}</p>
              {authStatus === "authenticated" ? (
                <button
                  className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  onClick={retryCartSync}
                  type="button"
                >
                  Retry
                </button>
              ) : null}
            </div>
          ) : (
            <Loading label="Loading your cart..." />
          )}
        </Container>
      </main>
    );
  }

  if (cart.length === 0) {
    return <EmptyCart />;
  }

  const subtotal = cart.reduce(
    (total, line) => total + getUnitPrice(line.product) * line.quantity,
    0,
  );
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  function confirmPendingAction() {
    if (confirmAction?.kind === "clear") {
      clearCart();
    } else if (confirmAction?.kind === "remove") {
      removeFromCart(confirmAction.productId);
    }

    setConfirmAction(null);
  }

  return (
    <main className="flex-1 bg-gray-50/50 py-8 sm:py-10">
      <Container>
        <CartBreadcrumbs />

        <header className="mb-7 flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon className="h-7 w-7" name="cart" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Shopping Cart
            </h1>
            <p aria-live="polite" className="mt-1 text-sm text-slate-500">
              You have {cartCount} {cartCount === 1 ? "item" : "items"} in your
              cart
            </p>
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_28rem]">
          <section aria-label="Cart items">
            <ul className="space-y-4">
              {cart.map(({ product, quantity }) => {
                const unitPrice = getUnitPrice(product);
                const maxQuantity =
                  typeof product.quantity === "number"
                    ? product.quantity
                    : Number.MAX_SAFE_INTEGER;

                return (
                  <li
                    className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                    key={product.id}
                  >
                    <Link
                      aria-label={`View ${product.title}`}
                      className="relative h-24 w-24 shrink-0 self-center overflow-hidden rounded-lg bg-white sm:self-auto"
                      href={`/products/${encodeURIComponent(product.id)}`}
                    >
                      <Image
                        alt={product.title}
                        className="object-contain p-1"
                        fill
                        sizes="96px"
                        src={product.imageCover}
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        className="line-clamp-2 font-semibold text-navy-900 transition-colors hover:text-brand-700"
                        href={`/products/${encodeURIComponent(product.id)}`}
                      >
                        {product.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.categoryName}
                      </p>
                      <p className="mt-2 text-base font-bold text-brand-700">
                        {formatPrice(unitPrice)} EGP
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end sm:gap-3">
                      <div
                        aria-label={`Quantity: ${quantity}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 p-1"
                      >
                        <button
                          aria-label={`Decrease ${product.title} quantity`}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={quantity <= 1}
                          onClick={() =>
                            setCartQuantity(product.id, quantity - 1)
                          }
                          type="button"
                        >
                          <Icon className="h-4 w-4" name="minus" />
                        </button>
                        <span className="min-w-6 text-center text-sm font-semibold text-navy-900">
                          {quantity}
                        </span>
                        <button
                          aria-label={`Increase ${product.title} quantity`}
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={quantity >= maxQuantity}
                          onClick={() =>
                            setCartQuantity(product.id, quantity + 1)
                          }
                          type="button"
                        >
                          <Icon className="h-4 w-4" name="plus" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <p className="text-right">
                          <span className="block text-xs text-slate-500">
                            Total
                          </span>
                          <span className="text-sm font-bold text-navy-900">
                            {formatPrice(unitPrice * quantity)} EGP
                          </span>
                        </p>
                        <button
                          aria-label={`Remove ${product.title} from cart`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          onClick={() =>
                            setConfirmAction({
                              kind: "remove",
                              productId: product.id,
                              productTitle: product.title,
                            })
                          }
                          title="Remove item"
                          type="button"
                        >
                          <Icon className="h-4 w-4" name="trash" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-red-600"
                onClick={() => setConfirmAction({ kind: "clear" })}
                type="button"
              >
                <Icon className="h-4 w-4" name="trash" />
                Clear all items
              </button>
            </div>
          </section>

          <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Icon className="h-5 w-5" name="lock" />
                <h2 className="text-lg font-bold">Order Summary</h2>
              </div>
              <p className="mt-1 pl-[1.875rem] text-xs font-medium text-white/90">
                {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
              </p>
            </header>

            <div className="space-y-5 p-5 sm:p-6">
              <div
                className={`flex items-center gap-3 rounded-xl px-4 py-3.5 ${
                  qualifiesForFreeShipping
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-50 text-slate-700"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    qualifiesForFreeShipping
                      ? "bg-emerald-100"
                      : "bg-white text-brand-700"
                  }`}
                >
                  <Icon className="h-5 w-5" name="truck" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {qualifiesForFreeShipping
                      ? "Free Shipping!"
                      : "Free shipping over 500 EGP"}
                  </p>
                  <p className="mt-0.5 text-xs leading-5">
                    {qualifiesForFreeShipping
                      ? "You qualify for free delivery"
                      : `Add ${formatPrice(
                          FREE_SHIPPING_THRESHOLD - subtotal,
                        )} EGP to qualify for free delivery`}
                  </p>
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Subtotal</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {formatPrice(subtotal)} EGP
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Shipping</dt>
                  <dd
                    className={`text-right text-xs font-semibold ${
                      qualifiesForFreeShipping
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {qualifiesForFreeShipping
                      ? "FREE"
                      : "Calculated at checkout"}
                  </dd>
                </div>
                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="font-semibold text-navy-900">
                      {qualifiesForFreeShipping ? "Total" : "Estimated total"}
                    </dt>
                    <dd className="text-right text-xl font-bold tracking-tight text-navy-900">
                      {formatPrice(subtotal)}
                      <span className="ml-1 text-xs font-medium text-slate-500">
                        EGP
                      </span>
                    </dd>
                  </div>
                </div>
              </dl>

              <button
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 text-sm font-medium text-slate-600 transition-colors hover:border-brand-400 hover:bg-brand-50/50 hover:text-brand-700 active:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                onClick={() =>
                  setPromoNotice(
                    "Promo codes are not available because no promotion service is configured.",
                  )
                }
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM7.5 9A1.5 1.5 0 1 0 7.5 6a1.5 1.5 0 0 0 0 3Z" />
                </svg>
                Apply Promo Code
              </button>

              <Link
                className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 text-sm font-bold text-white shadow-lg shadow-brand-700/15 transition hover:from-brand-700 hover:to-brand-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                href="/checkout"
              >
                <Icon className="h-4 w-4" name="lock" />
                Secure Checkout
              </Link>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-emerald-600" name="shield" />
                  Secure Payment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-blue-600" name="truck" />
                  Free Delivery
                </span>
              </div>

              {promoNotice ? (
                <p
                  aria-live="polite"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900"
                  role="status"
                >
                  {promoNotice}
                </p>
              ) : null}

              <Link
                className="flex min-h-9 items-center justify-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-900"
                href="/products"
              >
                <Icon className="h-4 w-4" name="arrow-left" />
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </Container>

      {confirmAction ? (
        <ConfirmationDialog
          confirmLabel={
            confirmAction.kind === "clear" ? "Yes, Clear All" : "Remove"
          }
          description={
            confirmAction.kind === "clear"
              ? "All items will be removed from your cart. This action cannot be undone."
              : `Remove ${confirmAction.productTitle} from your cart?`
          }
          onCancel={() => setConfirmAction(null)}
          onConfirm={confirmPendingAction}
          title={
            confirmAction.kind === "clear" ? "Clear Your Cart?" : "Remove Item?"
          }
        />
      ) : null}
    </main>
  );
}
