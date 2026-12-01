import {
  authenticatedApiFailureResponse,
  callRouteApi,
  getAuthToken,
  readJsonObject,
  serviceUnavailableResponse,
} from "@/lib/auth-api";
import { fetchAccountCart } from "@/lib/account-commerce-api";

function requireTokenResponse() {
  return Response.json(
    { message: "Sign in to use your account cart." },
    { status: 401 },
  );
}

export async function GET() {
  const token = await getAuthToken();
  if (!token) {
    return requireTokenResponse();
  }

  try {
    const result = await fetchAccountCart(token);
    if (!result.response.ok) {
      return authenticatedApiFailureResponse(result.response, result.payload);
    }
    return Response.json({ cart: result.data });
  } catch (error) {
    return serviceUnavailableResponse(error, "account cart");
  }
}

export async function POST(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return requireTokenResponse();
  }

  const body = await readJsonObject(request);
  const productId =
    typeof body?.productId === "string" ? body.productId.trim() : "";
  if (!/^[\da-f]{24}$/i.test(productId)) {
    return Response.json({ message: "Choose a valid product." }, { status: 400 });
  }

  try {
    const mutation = await callRouteApi(
      "/cart",
      "POST",
      { productId },
      token,
      "v2",
    );
    if (!mutation.response.ok) {
      return authenticatedApiFailureResponse(mutation.response, mutation.payload);
    }

    const result = await fetchAccountCart(token);
    if (!result.response.ok) {
      return authenticatedApiFailureResponse(result.response, result.payload);
    }
    return Response.json({ cart: result.data });
  } catch (error) {
    return serviceUnavailableResponse(error, "account cart");
  }
}

export async function DELETE() {
  const token = await getAuthToken();
  if (!token) {
    return requireTokenResponse();
  }

  try {
    const mutation = await callRouteApi("/cart", "DELETE", undefined, token, "v2");
    if (!mutation.response.ok) {
      return authenticatedApiFailureResponse(mutation.response, mutation.payload);
    }

    const result = await fetchAccountCart(token);
    if (!result.response.ok) {
      return authenticatedApiFailureResponse(result.response, result.payload);
    }
    return Response.json({ cart: result.data });
  } catch (error) {
    return serviceUnavailableResponse(error, "account cart");
  }
}

