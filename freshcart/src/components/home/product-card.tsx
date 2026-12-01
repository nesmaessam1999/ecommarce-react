import Image from "next/image";
import Link from "next/link";
import {
  AddToCartButton,
  WishlistButton,
} from "@/components/commerce/product-actions";
import { HomeProduct } from "@/lib/home-data";
import { Icon } from "@/components/shared/icon";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    price,
  );
}

export function ProductCard({ product }: { product: HomeProduct }) {
  const discountedPrice = product.priceAfterDiscount ?? product.price;
  const hasDiscount = discountedPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - discountedPrice) / product.price) * 100)
    : 0;
  const productHref = `/products/${product.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative h-64 shrink-0 overflow-hidden bg-white sm:h-[19rem]">
        <Link
          aria-label={`View ${product.title}`}
          className="absolute inset-0"
          href={productHref}
        >
          <Image
            alt={product.title}
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105 sm:p-5"
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            src={product.imageCover}
          />
        </Link>
        {hasDiscount ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{discountPercent}%
          </span>
        ) : null}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-3">
          <WishlistButton
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-600 shadow-sm transition-colors hover:text-red-500"
            product={product}
          />
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-600 shadow-sm"
          >
            <Icon className="h-5 w-5" name="refresh-cw" />
          </span>
          <Link
            aria-label={`View ${product.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-600 shadow-sm transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            href={productHref}
          >
            <Icon className="h-5 w-5" name="eye" />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 py-2">
        <p className="text-sm font-medium text-slate-500">{product.categoryName}</p>
        <Link
          className="mt-1 line-clamp-2 min-h-10 text-base font-semibold leading-5 text-navy-900 transition-colors hover:text-brand-700"
          href={productHref}
        >
          {product.title}
        </Link>

        <div
          aria-label={`${product.ratingsAverage.toFixed(1)} out of 5 stars, ${product.ratingsQuantity} reviews`}
          className="mt-1 flex items-center gap-1.5"
          role="img"
        >
          <span aria-hidden="true" className="flex text-amber-400">
            {Array.from({ length: 5 }, (_, index) => (
              <Icon
                className="h-4 w-4"
                fill={
                  index < Math.round(product.ratingsAverage)
                    ? "currentColor"
                    : "none"
                }
                key={index}
                name="star"
                strokeWidth={1.4}
              />
            ))}
          </span>
          <span className="text-sm text-slate-600">
            {product.ratingsAverage.toFixed(1)}
          </span>
          <span className="text-sm text-slate-500">
            ({product.ratingsQuantity})
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-navy-900">
              {formatPrice(discountedPrice)} EGP
            </span>
            {hasDiscount ? (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.price)} EGP
              </span>
            ) : null}
          </div>
          <AddToCartButton
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            icon="plus"
            product={product}
          />
        </div>

      </div>
    </article>
  );
}
