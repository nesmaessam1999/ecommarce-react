import {
  apiFailureResponse,
  callRouteApi,
  clearResetFlow,
  isResetCodeVerifiedFor,
  readApiMessage,
  readJsonObject,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const newPassword =
    typeof body?.newPassword === "string" ? body.newPassword : "";

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    newPassword.length < 8
  ) {
    return Response.json(
      { message: "Enter a valid email address and a password of at least 8 characters." },
      { status: 400 },
    );
  }

  if (!(await isResetCodeVerifiedFor(email))) {
    return Response.json(
      { message: "Verify your reset code before changing the password." },
      { status: 403 },
    );
  }

  try {
    const { payload, response } = await callRouteApi(
      "/auth/resetPassword",
      "PUT",
      { email, newPassword },
    );

    if (!response.ok) {
      return apiFailureResponse(response, payload);
    }

    await clearResetFlow();
    return Response.json({
      message: readApiMessage(payload) ?? "Your password has been reset.",
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
