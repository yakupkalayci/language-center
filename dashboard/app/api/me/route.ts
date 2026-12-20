import { proxyToApi } from "../_lib/proxy";

export async function GET() {
  return proxyToApi("/admin/me");
}
