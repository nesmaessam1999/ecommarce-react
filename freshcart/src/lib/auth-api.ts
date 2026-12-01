import "server-only";

import { cookies } from "next/headers";
import { ROUTE_API_BASE_URL } from "@/lib/route-api";
import type { AuthUser } from "@/lib/auth-types";

export const AUTH_COOKIE_NAME = "freshcart_auth";
const RESET_FLOW_COOKIE_NAME = "freshcart_reset_flow";
const RESET_VERIFIED_COOKIE_NAME = "freshcart_reset_verified";
const RESET_FLOW_TTL_SECONDS = 15 * 60;

export type RouteApiResult = {
  payload: unknown;
  response: Response;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function readJsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

export function readApiMessage(value: unknown): string | null {
  if (!isRecord(value) || typeof value.message !== "string") {
    return null;
  }

  return value.message;
}

export function readAuthUser(value: unknown): AuthUser | null {
  if (!isRecord(value)) {
    return null;
  }

  const user: AuthUser = {};
  if (typeof value.name === "string") {
    user.name = value.name;
  }
  if (typeof value.email === "string") {
    user.email = value.email;
  }
  if (typeof value.role === "string") {
    user.role = value.role;
  }

  return Object.keys(user).length > 0 ? user : null;
}

export async function callRouteApi(
  path: string,
  method: string,
  body?: unknown,
  token?: string,
  apiVersion: "v1" | "v2" = "v1",
): Promise<RouteApiResult> {
  const headers = new Headers();
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("token", token);
  }

  const baseUrl =
    apiVersion === "v2"
      ? `${ROUTE_API_BASE_URL.replace(/\/api\/v1$/, "")}/api/v2`
      : ROUTE_API_BASE_URL;
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = { message: text };
    }
  }

  return { payload, response };
}

export function apiFailureResponse(
  response: Response,
  payload: unknown,
): Response {
  const message =
    readApiMessage(payload) ??
    `The authentication service returned status ${response.status}.`;

  return Response.json({ message }, { status: response.status });
}

export async function authenticatedApiFailureResponse(
  response: Response,
  payload: unknown,
): Promise<Response> {
  if (response.status === 401) {
    await clearAuthToken();
  }

  return apiFailureResponse(response, payload);
}

export function serviceUnavailableResponse(
  error: unknown,
  service = "authentication",
): Response {
  console.error(`The Route E-commerce API ${service} request failed.`, error);
  return Response.json(
    { message: `The ${service} service is temporarily unavailable.` },
    { status: 502 },
  );
}

export async function getAuthToken() {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function setAuthToken(token: string, rememberMe: boolean) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export async function clearAuthToken() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function setResetFlowEmail(email: string) {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: RESET_FLOW_TTL_SECONDS,
  };
  cookieStore.set(RESET_FLOW_COOKIE_NAME, email, options);
  cookieStore.delete(RESET_VERIFIED_COOKIE_NAME);
}

export async function getResetFlowEmail() {
  const cookieStore = await cookies();
  return cookieStore.get(RESET_FLOW_COOKIE_NAME)?.value ?? null;
}

export async function markResetCodeVerified() {
  const cookieStore = await cookies();
  const email = cookieStore.get(RESET_FLOW_COOKIE_NAME)?.value;
  if (!email) {
    return false;
  }

  cookieStore.set(RESET_VERIFIED_COOKIE_NAME, email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: RESET_FLOW_TTL_SECONDS,
  });
  return true;
}

export async function isResetCodeVerifiedFor(email: string) {
  const cookieStore = await cookies();
  return (
    cookieStore.get(RESET_FLOW_COOKIE_NAME)?.value === email &&
    cookieStore.get(RESET_VERIFIED_COOKIE_NAME)?.value === email
  );
}

export async function clearResetFlow() {
  const cookieStore = await cookies();
  cookieStore.delete(RESET_FLOW_COOKIE_NAME);
  cookieStore.delete(RESET_VERIFIED_COOKIE_NAME);
}
