import { NextRequest, NextResponse } from "next/server";
import { proxyToApi } from "../_lib/proxy";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ status: "error", error: "Geçersiz istek" }, { status: 400 });
  }

  return proxyToApi("/admin/login", {
    method: "POST",
    body: { email: body.email, password: body.password },
    forwardCookies: false,
    // Token'lar httpOnly çerezde kalır; tarayıcıdaki JavaScript'e gönderilmez.
    transform: ({ accessToken, refreshToken, ...rest }) => rest,
  });
}
