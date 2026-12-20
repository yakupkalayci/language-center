import { NextRequest } from "next/server";
import { pageQuery, proxyToApi } from "../_lib/proxy";

export async function GET(req: NextRequest) {
  return proxyToApi(`/admin/feedbacks?${pageQuery(req.nextUrl.searchParams)}`);
}
