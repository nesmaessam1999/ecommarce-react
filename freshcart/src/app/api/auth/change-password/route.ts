import {
  authenticatedApiFailureResponse,
  callRouteApi,
  clearAuthToken,
  getAuthToken,
  readApiMessage,
  readJsonObject,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

export async function POST(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return Response.json(
      { message: "Sign in to change your password." },
      { status: 401 },
    );
  }

  const body = await readJsonObject(request);
  const currentPassword =
    typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const rePassword =
    typeof body?.rePassword === "string" ? body.rePassword : "";

  if (
    currentPassword.length === 0 ||
    password.length < 8 ||
    password !== rePassword
  ) {
    return Response.json(
      { message: "Check your current password and new password confirmation." },
      { status: 400 },
    );
  }

  try {
    const { payload, response } = await callRouteApi(
      "/users/changeMyPassword",
      "PUT",
      { currentPassword, password, rePassword },
      token,
    );

    if (!response.ok) {
      return authenticatedApiFailureResponse(response, payload);
    }

    await clearAuthToken();
    return Response.json({
      authenticated: false,
      message: readApiMessage(payload) ?? "Password changed. Sign in again to continue.",
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
