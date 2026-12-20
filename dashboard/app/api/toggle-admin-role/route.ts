import { NextRequest } from "next/server";
import { badRequest, proxyToApi, safeId } from "../_lib/proxy";

export async function PUT(req: NextRequest) {
  const userId = safeId(req.nextUrl.searchParams.get("userId"));
  if (!userId) return badRequest();
  return proxyToApi(`/admin/users/toggle-admin-role/${userId}`, { method: "PUT" });
}
