import {
  callRouteApi,
  clearAuthToken,
  getAuthToken,
  readAuthUser,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

export async function GET() {
  const token = await getAuthToken();
  if (!token) {
    return Response.json({ authenticated: false, user: null });
  }

  try {
    const { payload, response } = await callRouteApi(
      "/auth/verifyToken",
      "GET",
      undefined,
      token,
    );

    if (response.status === 401 || response.status === 403) {
      await clearAuthToken();
      return Response.json({ authenticated: false, user: null });
    }

    if (!response.ok) {
      return Response.json(
        { message: "Could not verify the current session." },
        { status: 502 },
      );
    }

    const decoded =
      typeof payload === "object" && payload !== null && "decoded" in payload
        ? payload.decoded
        : null;

    return Response.json({
      authenticated: true,
      user: readAuthUser(decoded),
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
