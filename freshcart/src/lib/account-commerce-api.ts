import "server-only";

import {
  callRouteApi,
  isRecord,
  readJsonObject,
  type RouteApiResult,
} from "@/lib/auth-api";
import {
  getProductByIdData,
  parseProducts,
  type HomeProduct,
} from "@/lib/home-data";

export type AccountCartLine = {
  product: HomeProduct;
  quantity: number;
};

export type AccountCommerceState = {
  cart: AccountCartLine[];
  wishlist: HomeProduct[];
};

export async function parseCartCount(request: Request) {
  const body = await readJsonObject(request);
  const count = isRecord(body) ? body.count : undefined;
  return typeof count === "number" && Number.isInteger(count) ? count : null;
}

function getCartProductId(value: unknown): string | null {
  const candidate =
    typeof value === "string"
      ? value
      : isRecord(value)
        ? typeof value._id === "string"
          ? value._id
          : value.id
        : null;

  return typeof candidate === "string" && candidate.trim().length > 0
    ? candidate.trim()
    : null;
}

async function readCartProduct(
  value: unknown,
  index: number,
): Promise<HomeProduct> {
  try {
    return parseProducts([value])[0];
  } catch (error) {
    const productId = getCartProductId(value);
    if (!productId) {
      throw error;
    }

    const product = await getProductByIdData(productId);
    if (!product) {
      throw new Error(
        `The account cart references unavailable product ${productId} at line ${index}.`,
      );
    }

    return product;
  }
}

async function readCartLines(payload: unknown): Promise<AccountCartLine[]> {
  if (
    !isRecord(payload) ||
    !isRecord(payload.data) ||
    !Array.isArray(payload.data.products)
  ) {
    throw new Error("The account cart response has an invalid shape.");
  }

  return Promise.all(
    payload.data.products.map(async (value, index) => {
      if (
        !isRecord(value) ||
        typeof value.count !== "number" ||
        !Number.isInteger(value.count) ||
        value.count < 1
      ) {
        throw new Error(
          `The account cart line ${index} has an invalid quantity.`,
        );
      }

      return {
        product: await readCartProduct(value.product, index),
        quantity: value.count,
      };
    }),
  );
}

function readWishlist(payload: unknown): HomeProduct[] {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The account wishlist response has an invalid shape.");
  }

  return parseProducts(payload.data);
}

export async function fetchAccountCart(token: string) {
  const result = await callRouteApi("/cart", "GET", undefined, token, "v2");
  return {
    ...result,
    data: result.response.ok ? await readCartLines(result.payload) : null,
  };
}

export async function fetchAccountWishlist(token: string) {
  const result = await callRouteApi("/wishlist", "GET", undefined, token);
  return { ...result, data: result.response.ok ? readWishlist(result.payload) : null };
}

export async function fetchAccountCommerceState(
  token: string,
): Promise<AccountCommerceState> {
  const [cart, wishlist]: [RouteApiResult, RouteApiResult] = await Promise.all([
    callRouteApi("/cart", "GET", undefined, token, "v2"),
    callRouteApi("/wishlist", "GET", undefined, token),
  ]);

  if (!cart.response.ok) {
    throw new Error(`The account cart request failed with status ${cart.response.status}.`);
  }
  if (!wishlist.response.ok) {
    throw new Error(
      `The account wishlist request failed with status ${wishlist.response.status}.`,
    );
  }

  return {
    cart: await readCartLines(cart.payload),
    wishlist: readWishlist(wishlist.payload),
  };
}
