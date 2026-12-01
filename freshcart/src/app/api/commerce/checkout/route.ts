import {
  authenticatedApiFailureResponse,
  callRouteApi,
  getAuthToken,
  isRecord,
  readJsonObject,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

type ShippingAddress = {
  city: string;
  details: string;
  phone: string;
};

function isShippingAddress(value: unknown): value is ShippingAddress {
  return (
    isRecord(value) &&
    typeof value.city === "string" &&
    value.city.trim().length > 0 &&
    value.city.length <= 100 &&
    typeof value.details === "string" &&
    value.details.trim().length > 0 &&
    value.details.length <= 500 &&
    typeof value.phone === "string" &&
    /^01[0125]\d{8}$/.test(value.phone)
  );
}

function getCartId(payload: unknown) {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    return null;
  }

  const cartId =
    typeof payload.data._id === "string"
      ? payload.data._id
      : payload.data.id;
  return typeof cartId === "string" && /^[\da-f]{24}$/i.test(cartId)
    ? cartId
    : null;
}

function getCheckoutUrl(payload: unknown) {
  if (!isRecord(payload) || !isRecord(payload.session)) {
    return null;
  }

  const checkoutUrl = payload.session.url;
  if (typeof checkoutUrl !== "string") {
    return null;
  }

  try {
    const url = new URL(checkoutUrl);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return Response.json(
      { message: "Sign in before placing your order." },
      { status: 401 },
    );
  }

  const body = await readJsonObject(request);
  const paymentMethod = body?.paymentMethod;
  const shippingAddress = body?.shippingAddress;
  if (
    (paymentMethod !== "cash" && paymentMethod !== "online") ||
    !isShippingAddress(shippingAddress)
  ) {
    return Response.json(
      { message: "Enter a valid delivery address and payment method." },
      { status: 400 },
    );
  }

  try {
    const cart = await callRouteApi("/cart", "GET", undefined, token, "v2");
    if (!cart.response.ok) {
      return authenticatedApiFailureResponse(cart.response, cart.payload);
    }

    if (
      !isRecord(cart.payload) ||
      !isRecord(cart.payload.data) ||
      !Array.isArray(cart.payload.data.products) ||
      cart.payload.data.products.length === 0
    ) {
      return Response.json(
        { message: "Your cart is empty. Add items before placing your order." },
        { status: 400 },
      );
    }

    const cartId = getCartId(cart.payload);
    if (!cartId) {
      return Response.json(
        { message: "The account cart response did not include a valid cart id." },
        { status: 502 },
      );
    }

    if (paymentMethod === "online") {
      const returnUrl = new URL(request.url).origin;
      const query = new URLSearchParams({ url: returnUrl });
      const result = await callRouteApi(
        `/orders/checkout-session/${encodeURIComponent(cartId)}?${query}`,
        "POST",
        { shippingAddress },
        token,
      );
      if (!result.response.ok) {
        return authenticatedApiFailureResponse(result.response, result.payload);
      }

      const checkoutUrl = getCheckoutUrl(result.payload);
      if (!checkoutUrl) {
        return Response.json(
          { message: "The payment service did not return a valid Stripe Checkout URL." },
          { status: 502 },
        );
      }

      return Response.json({ checkoutUrl });
    }

    const result = await callRouteApi(
      `/orders/${encodeURIComponent(cartId)}`,
      "POST",
      { shippingAddress },
      token,
    );
    if (!result.response.ok) {
      return authenticatedApiFailureResponse(result.response, result.payload);
    }

    return Response.json({ status: "success" });
  } catch (error) {
    return serviceUnavailableResponse(error, "checkout");
  }
}
