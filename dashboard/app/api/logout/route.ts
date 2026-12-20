import { proxyToApi } from "../_lib/proxy";

export async function POST() {
  return proxyToApi("/admin/logout", { method: "POST" });
}
