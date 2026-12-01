"use client";

import { Icon, type IconName } from "@/components/shared/icon";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import type { HomeProduct } from "@/lib/home-data";
import { useEffect, useState } from "react";

function useClientReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return ready;
}

export function WishlistButton({
  className = "",
  product,
  showLabel = false,
}: {
  className?: string;
  product: HomeProduct;
  showLabel?: boolean;
}) {
  const { wishlistHydrated, isInWishlist, toggleWishlist } = useWishlistCart();
  const clientReady = useClientReady();
  const isSaved = clientReady && isInWishlist(product.id);
  const label = isSaved ? "Remove from wishlist" : "Add to wishlist";

  return (
    <button
      aria-label={label}
      aria-pressed={isSaved}
      className={className}
      disabled={!wishlistHydrated || !clientReady}
      onClick={() => toggleWishlist(product)}
      title={label}
      type="button"
    >
      <Icon
        className={`h-4 w-4 ${isSaved ? "fill-current text-red-500" : ""}`}
        fill={isSaved ? "currentColor" : "none"}
        name="heart"
      />
      {showLabel ? (
        <span>{isSaved ? "Remove from Wishlist" : "Add to Wishlist"}</span>
      ) : null}
    </button>
  );
}

export function AddToCartButton({
  className = "",
  icon = "cart",
  label,
  product,
  quantity = 1,
}: {
  className?: string;
  icon?: Extract<IconName, "cart" | "plus">;
  label?: string;
  product: HomeProduct;
  quantity?: number;
}) {
  const { addToCart, cartHydrated } = useWishlistCart();
  const clientReady = useClientReady();
  const outOfStock = product.quantity === 0;

  return (
    <button
      aria-label={label ?? `Add ${product.title} to cart`}
      className={className}
      disabled={!cartHydrated || !clientReady || outOfStock}
      onClick={() => addToCart(product, quantity)}
      title={outOfStock ? "Out of stock" : label ?? "Add to cart"}
      type="button"
    >
      <Icon className="h-4 w-4" name={icon} />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
