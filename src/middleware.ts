import { NextRequest, NextResponse } from "next/server";
import { detectLang, isLang, type Lang } from "@/lib/i18n";

export function middleware(req: NextRequest) {
  const cookie = req.cookies.get("sd-lang")?.value;
  const queryLang = req.nextUrl.searchParams.get("lang");
  const lang: Lang = isLang(queryLang)
    ? queryLang
    : isLang(cookie) ? cookie : detectLang(req.headers.get("accept-language"));

  const headers = new Headers(req.headers);
  headers.set("x-sd-lang", lang);
  const res = NextResponse.next({ request: { headers } });
  if (isLang(queryLang) || !isLang(cookie)) {
    res.cookies.set("sd-lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|icon\\.svg|favicon\\.ico).*)"],
};
