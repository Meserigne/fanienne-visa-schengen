import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "tukki_admin_session";

/** Public routes that must resolve regardless of URL casing. */
const CANONICAL_PATHS = new Map(
  [
    "/",
    "/etudiants",
    "/entreprises",
    "/tourisme",
    "/sante",
    "/long-sejour",
    "/artistes",
    "/qui-nous-sommes",
    "/nous-contacter",
    "/politique-de-confidentialite",
    "/admin",
    "/admin/login",
  ].map((path) => [path.toLowerCase(), path]),
);

/** Human-readable aliases such as /Long séjour or /Santé. */
const PATH_ALIASES = new Map<string, string>([
  ["/long-sejour", "/long-sejour"],
  ["/longsejour", "/long-sejour"],
  ["/sejour", "/long-sejour"],
  ["/sante", "/sante"],
  ["/sante-soins", "/sante"],
  ["/sante-soins-medicaux", "/sante"],
  ["/professionnels", "/entreprises"],
  ["/professionnel", "/entreprises"],
  ["/tourisme-famille", "/tourisme"],
  ["/qui-sommes-nous", "/qui-nous-sommes"],
  ["/qui-nous-sommes", "/qui-nous-sommes"],
  ["/contact", "/nous-contacter"],
  ["/contactez-nous", "/nous-contacter"],
  ["/nous-contacter", "/nous-contacter"],
]);

function getSecret() {
  const secret = process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

function foldPath(pathname: string): string {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    decoded = pathname;
  }

  const folded = decoded
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9/]+/g, "-")
    .replace(/\/+/g, "/")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/\/$/, "");

  return folded || "/";
}

function normalizePublicPath(pathname: string): string | null {
  if (pathname === "/") return null;

  const folded = foldPath(pathname);
  const canonical =
    PATH_ALIASES.get(folded) || CANONICAL_PATHS.get(folded) || null;
  if (canonical && canonical !== pathname) {
    return canonical;
  }

  const lowered = pathname.toLowerCase();
  // Any /Admin/... casing → keep admin path structure but normalize known prefixes
  if (lowered.startsWith("/admin/") && pathname !== lowered) {
    return lowered;
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const normalized = normalizePublicPath(pathname);
  if (normalized) {
    const url = request.nextUrl.clone();
    url.pathname = normalized;
    return NextResponse.redirect(url, 308);
  }

  if (!pathname.toLowerCase().startsWith("/admin")) {
    return NextResponse.next();
  }

  const adminPath = pathname.toLowerCase();
  if (adminPath === "/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const secret = getSecret();

  if (!token || !secret) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  try {
    await jwtVerify(token, secret);
    return NextResponse.next();
  } catch {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    const res = NextResponse.redirect(url);
    res.cookies.delete(COOKIE_NAME);
    return res;
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|images|robots.txt|sitemap.xml|api).*)",
  ],
};
