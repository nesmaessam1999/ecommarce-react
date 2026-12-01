import {
  apiFailureResponse,
  callRouteApi,
  readApiMessage,
  readJsonObject,
  setResetFlowEmail,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { message: "Enter a valid email address." },
      { status: 400 },
    );
  }

  try {
    const { payload, response } = await callRouteApi(
      "/auth/forgotPasswords",
      "POST",
      { email },
    );

    if (!response.ok) {
      return apiFailureResponse(response, payload);
    }

    await setResetFlowEmail(email);
    return Response.json({
      message: readApiMessage(payload) ?? "If the account exists, a reset code has been sent.",
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
