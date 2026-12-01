"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/commerce/product-actions";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import { useAuth } from "@/components/auth/auth-provider";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import { Loading } from "@/components/ui/loading";
import type { HomeProduct } from "@/lib/home-data";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(price);
}

function productPrice(product: HomeProduct) {
  return product.priceAfterDiscount ?? product.price;
}

function Breadcrumbs() {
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
        Wishlist
      </span>
    </nav>
  );
}

function EmptyWishlist() {
  return (
    <main className="flex-1 bg-gray-50/50">
      <Container className="flex min-h-[26rem] items-center justify-center py-16">
        <div className="max-w-lg text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500">
            <Icon className="h-9 w-9" name="heart" />
          </span>
          <h1 className="mt-6 text-2xl font-bold text-navy-900">
            Your wishlist is empty
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Browse products and save your favorites here.
          </p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            href="/products"
          >
            Browse Products
            <Icon className="h-4 w-4" name="arrow-right" />
          </Link>
        </div>
      </Container>
    </main>
  );
}

export function WishlistPageClient() {
  const { status: authStatus } = useAuth();
  const {
    removeFromWishlist,
    retryWishlistSync,
    wishlist,
    wishlistError,
    wishlistHydrated,
  } = useWishlistCart();

  if (!wishlistHydrated) {
    return (
      <main className="flex-1 bg-gray-50/50">
        <Container className="py-16">
          {wishlistError ? (
            <div
              className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm"
              role="alert"
            >
              <p className="text-sm leading-6 text-red-700">{wishlistError}</p>
              {authStatus === "authenticated" ? (
                <button
                  className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  onClick={retryWishlistSync}
                  type="button"
                >
                  Retry
                </button>
              ) : null}
            </div>
          ) : (
            <Loading label="Loading your wishlist..." />
          )}
        </Container>
      </main>
    );
  }

  if (wishlist.length === 0) {
    return <EmptyWishlist />;
  }

  return (
    <main className="flex-1 bg-gray-50/50 py-8 sm:py-10">
      <Container>
        <Breadcrumbs />

        <header className="mb-7 flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <Icon className="h-7 w-7" name="heart" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
              {authStatus === "authenticated"
                ? " in your Route account"
                : " on this device"}
            </p>
          </div>
        </header>

        <section
          aria-label="Saved products"
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="hidden grid-cols-[minmax(0,1fr)_8rem_8rem_13rem] items-center gap-4 bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-600 sm:grid">
            <span>Product</span>
            <span>Price</span>
            <span>Status</span>
            <span className="text-center">Actions</span>
          </div>

          <ul className="divide-y divide-slate-100">
            {wishlist.map((product) => {
              const inStock = product.quantity === undefined || product.quantity > 0;
              const stockLabel =
                product.quantity === undefined
                  ? "Availability varies"
                  : inStock
                    ? "In Stock"
                    : "Out of Stock";

              return (
                <li
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[minmax(0,1fr)_8rem_8rem_13rem] sm:gap-4 sm:px-6"
                  key={product.id}
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <Link
                      aria-label={`View ${product.title}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white sm:h-20 sm:w-20"
                      href={`/products/${encodeURIComponent(product.id)}`}
                    >
                      <Image
                        alt={product.title}
                        className="object-contain p-1"
                        fill
                        sizes="80px"
                        src={product.imageCover}
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        className="line-clamp-2 text-sm font-semibold text-navy-900 transition-colors hover:text-brand-700 sm:text-base"
                        href={`/products/${encodeURIComponent(product.id)}`}
                      >
                        {product.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.categoryName}
                      </p>
                    </div>
                  </div>

                  <p className="text-right text-sm font-semibold text-navy-900 sm:text-left">
                    <span className="mr-1 text-xs font-normal text-slate-500 sm:hidden">
                      Price
                    </span>
                    {formatPrice(productPrice(product))} EGP
                  </p>

                  <p
                    className={`text-right text-xs font-medium sm:text-left ${
                      inStock ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {stockLabel}
                  </p>

                  <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
                    <AddToCartButton
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1 sm:px-4 sm:text-sm"
                      icon="cart"
                      label="Add to Cart"
                      product={product}
                    />
                    <button
                      aria-label={`Remove ${product.title} from wishlist`}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      onClick={() => removeFromWishlist(product.id)}
                      title="Remove"
                      type="button"
                    >
                      <Icon className="h-4 w-4" name="trash" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <Link
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition-colors hover:text-brand-900"
          href="/products"
        >
          <Icon className="h-4 w-4" name="arrow-left" />
          Continue Shopping
        </Link>
      </Container>
    </main>
  );
}
