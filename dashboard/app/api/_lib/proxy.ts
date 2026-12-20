import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

// Dashboard'ın route handler'ları için ortak proxy: admin çerezlerini API'ye iletir,
// API'nin durum kodunu ve gövdesini olduğu gibi döner, Set-Cookie başlıklarını
// tek tek taşır (birleştirilmiş başlık tarayıcıda tek çerez sayılıyordu).
export async function proxyToApi(
  path: string,
  init: { method?: string; body?: unknown; forwardCookies?: boolean; transform?: (data: any) => any } = {}
) {
  const { method = "GET", body, forwardCookies = true, transform } = init;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (forwardCookies) {
    headers.Cookie = (await cookies()).toString();
  }

  try {
    const apiResponse = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });

    const data = await apiResponse.json().catch(() => null);
    const response = NextResponse.json(
      transform && data ? transform(data) : data ?? { status: "error" },
      { status: apiResponse.status }
    );
    for (const cookie of apiResponse.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }
    return response;
  } catch (error) {
    console.error("Proxy API hatası:", error);
    return NextResponse.json({ status: "error", error: "Sunucu hatası" }, { status: 502 });
  }
}

// Sayfa parametrelerini yalnızca pozitif tam sayı olarak kabul eder.
export function pageQuery(searchParams: URLSearchParams) {
  const toPositiveInt = (value: string | null, fallback: number) => {
    const n = Number.parseInt(value ?? "", 10);
    return Number.isFinite(n) && n > 0 ? String(n) : String(fallback);
  };
  return new URLSearchParams({
    pageIndex: toPositiveInt(searchParams.get("pageIndex"), 1),
    pageSize: toPositiveInt(searchParams.get("pageSize"), 10),
  }).toString();
}

// Path parametresi olarak kullanılacak kimlik: "../" gibi değerlerle başka API
// uçlarına gidilmesin diye yalnızca güvenli karakterlere izin verilir.
export function safeId(value: string | null) {
  return value && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : null;
}

export const badRequest = () =>
  NextResponse.json({ status: "error", error: "Geçersiz istek" }, { status: 400 });
