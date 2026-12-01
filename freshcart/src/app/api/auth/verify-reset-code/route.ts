import {
  apiFailureResponse,
  callRouteApi,
  getResetFlowEmail,
  markResetCodeVerified,
  readApiMessage,
  readJsonObject,
  serviceUnavailableResponse,
} from "@/lib/auth-api";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const resetCode =
    typeof body?.resetCode === "string" ? body.resetCode.trim() : "";

  if (!/^\d{4,8}$/.test(resetCode)) {
    return Response.json(
      { message: "Enter the reset code from your email." },
      { status: 400 },
    );
  }

  if (!(await getResetFlowEmail())) {
    return Response.json(
      { message: "Request a reset code before verifying it." },
      { status: 400 },
    );
  }

  try {
    const { payload, response } = await callRouteApi(
      "/auth/verifyResetCode",
      "POST",
      { resetCode },
    );

    if (!response.ok) {
      return apiFailureResponse(response, payload);
    }

    if (!(await markResetCodeVerified())) {
      return Response.json(
        { message: "Your reset request has expired. Request a new code." },
        { status: 400 },
      );
    }

    return Response.json({
      message: readApiMessage(payload) ?? "Reset code verified.",
    });
  } catch (error) {
    return serviceUnavailableResponse(error);
  }
}
