import { NextRequest } from "next/server";
import { badRequest, proxyToApi, safeId } from "../_lib/proxy";

// DELETE: GET ile silme, admin'e tıklatılan bir bağlantıyla (CSRF) tetiklenebiliyordu.
export async function DELETE(req: NextRequest) {
  const userId = safeId(req.nextUrl.searchParams.get("userId"));
  if (!userId) return badRequest();
  return proxyToApi(`/admin/users/${userId}`, { method: "DELETE" });
}
