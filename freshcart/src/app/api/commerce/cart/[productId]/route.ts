import {
  authenticatedApiFailureResponse,
  callRouteApi,
  getAuthToken,
  serviceUnavailableResponse,
} from "@/lib/auth-api";
import {
  fetchAccountCart,
  parseCartCount,
} from "@/lib/account-commerce-api";

type RouteContext = {
  params: Promise<{ productId: string }>;
};

function requireTokenResponse() {
  return Response.json(
    { message: "Sign in to use your account cart." },
    { status: 401 },
  );
}

export async function PUT(request: Request, context: RouteContext) {
  const token = await getAuthToken();
  if (!token) {
    return requireTokenResponse();
  }

  const { productId } = await context.params;
  const count = await parseCartCount(request);
  if (
    !/^[\da-f]{24}$/i.test(productId) ||
    count === null ||
    count < 1 ||
    !Number.isSafeInteger(count)
  ) {
    return Response.json(
      { message: "Choose a valid product and quantity." },
      { status: 400 },
    );
  }

  try {
    const mutation = await callRouteApi(
      `/cart/${encodeURIComponent(productId)}`,
      "PUT",
      { count },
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

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  const token = await getAuthToken();
  if (!token) {
    return requireTokenResponse();
  }

  const { productId } = await context.params;
  if (!/^[\da-f]{24}$/i.test(productId)) {
    return Response.json({ message: "Choose a valid product." }, { status: 400 });
  }

  try {
    const mutation = await callRouteApi(
      `/cart/${encodeURIComponent(productId)}`,
      "DELETE",
      undefined,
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
