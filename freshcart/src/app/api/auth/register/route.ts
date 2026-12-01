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
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const rePassword = typeof body?.rePassword === "string" ? body.rePassword : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";

  if (
    name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 8 ||
    password !== rePassword ||
    phone.length < 7
  ) {
    return Response.json(
      { message: "Check your name, email, password, confirmation, and phone number." },
      { status: 400 },
    );
  }

  try {
    const { payload, response } = await callRouteApi("/auth/signup", "POST", {
      name,
      email,
      password,
      rePassword,
      phone,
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

    await setAuthToken(payload.token, true);
    return Response.json({
      authenticated: true,
      user: readAuthUser(payload.user),
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
