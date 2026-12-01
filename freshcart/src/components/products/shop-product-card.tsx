import Image from "next/image";
import Link from "next/link";
import {
  AddToCartButton,
  WishlistButton,
} from "@/components/commerce/product-actions";
import { Icon } from "@/components/shared/icon";
import type { HomeProduct } from "@/lib/home-data";

export function ShopProductCard({ product }: { product: HomeProduct }) {
  const productHref = `/products/${product.id}`;
  const price = product.priceAfterDiscount ?? product.price;
  const hasDiscount = price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;

  return (
    <article className="h-full overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="relative">
        <Link
          aria-label={`View ${product.title}`}
          className="relative block h-60 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-inset"
          href={productHref}
        >
          <Image
            alt={product.title}
            className="bg-white object-contain"
            fill
            sizes="(min-width: 1280px) 230px, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
            src={product.imageCover}
          />
        </Link>

        {hasDiscount ? (
          <div className="absolute left-3 top-3">
            <span className="rounded bg-red-500 px-2 py-1 text-xs text-white">
              -{discountPercent}%
            </span>
          </div>
        ) : null}

        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <WishlistButton
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition-colors hover:text-red-500"
            product={product}
          />
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm"
          >
            <Icon className="h-4 w-4" name="refresh-cw" />
          </span>
          <Link
            aria-label={`View ${product.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            href={productHref}
          >
            <Icon className="h-4 w-4" name="eye" />
          </Link>
        </div>
      </div>

      <div className="p-4">
        <p className="mb-1 text-xs text-gray-500">{product.categoryName}</p>
        <h2 className="mb-1 font-medium">
          <Link
            className="line-clamp-2 transition-colors hover:text-brand-700"
            href={productHref}
          >
            {product.title}
          </Link>
        </h2>

        <div
          aria-label={`${product.ratingsAverage} out of 5 stars, ${product.ratingsQuantity} reviews`}
          className="mb-2 flex min-h-6 items-center"
          role="img"
        >
          <span
            aria-hidden="true"
            className="mr-2 flex flex-wrap text-amber-400"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <span
                className="flex h-6 w-5 items-center justify-center"
                key={index}
              >
                <Icon
                  className="h-4 w-5"
                  fill="currentColor"
                  name="star"
                  strokeWidth={1.4}
                />
              </span>
            ))}
          </span>
          <span className="text-xs text-gray-500">
            {product.ratingsAverage} ({product.ratingsQuantity})
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span
              className={`text-lg font-bold ${hasDiscount ? "text-brand-600" : "text-gray-800"}`}
            >
              {price} EGP
            </span>
            {hasDiscount ? (
              <span className="ml-2 text-sm text-gray-500 line-through">
                {product.price} EGP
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
