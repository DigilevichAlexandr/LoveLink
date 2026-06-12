import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyTokenEdge } from "@/lib/jwt-edge";

const TOKEN_NAME = "lovelink_token";
const publicPaths = ["/", "/login", "/register"];
const authPaths = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(TOKEN_NAME)?.value;
  const isAuthenticated = token ? !!(await verifyTokenEdge(token)) : false;

  const isPublicPath = publicPaths.includes(pathname);
  const isAuthPath = authPaths.includes(pathname);
  const isApiPath = pathname.startsWith("/api");
  const isStaticPath =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/uploads") ||
    pathname.includes(".");

  if (isApiPath || isStaticPath) {
    return NextResponse.next();
  }

  if (!isAuthenticated && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthenticated && isAuthPath) {
    return NextResponse.redirect(new URL("/feed", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
