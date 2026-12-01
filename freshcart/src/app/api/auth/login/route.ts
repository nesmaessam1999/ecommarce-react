import {
  apiFailureResponse,
  callRouteApi,
  isRecord,
  readAuthUser,
  readJsonObject,
  serviceUnavailableResponse,
  setAuthToken,
} from "@/lib/auth-api";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
    return Response.json(
      { message: "Enter a valid email address and password." },
      { status: 400 },
    );
  }

  try {
    const { payload, response } = await callRouteApi("/auth/signin", "POST", {
      email,
      password,
    });

    if (!response.ok) {
      return apiFailureResponse(response, payload);
    }

    if (!isRecord(payload) || typeof payload.token !== "string") {
      return Response.json(
        { message: "The authentication service did not return a session token." },
        { status: 502 },
      );
    }

    await setAuthToken(payload.token, body?.rememberMe === true);
    return Response.json({
      authenticated: true,
      user: readAuthUser(payload.user),
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
