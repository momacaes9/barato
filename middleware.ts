import { NextResponse, type NextRequest } from "next/server";

// Pages are pre-rendered once per language (/pt/..., /en/...) and served from the CDN cache.
// Visitors keep clean URLs: we rewrite to the language from the "lang" cookie.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(pt|en)(\/|$)/.test(pathname)) return NextResponse.next();
  const lang = req.cookies.get("lang")?.value === "en" ? "en" : "pt";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api/|_next/|brand/|icon.svg|favicon.ico|sitemap.xml|robots.txt).*)"],
};
