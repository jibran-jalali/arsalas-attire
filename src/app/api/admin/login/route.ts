import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createAdminToken, getAdminCookieOptions } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.username !== process.env.ADMIN_USERNAME || body.password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    const secure = new URL(request.url).protocol === "https:";
    response.cookies.set(ADMIN_COOKIE_NAME, createAdminToken(), getAdminCookieOptions(secure));
    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
