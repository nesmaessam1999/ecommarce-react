import { clearAuthToken } from "@/lib/auth-api";

export async function POST() {
  await clearAuthToken();
  return Response.json({ authenticated: false });
}
