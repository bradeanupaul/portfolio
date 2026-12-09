import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DEMOS = new Set([
  "bella-notte",
  "veltra",
  "vanta-ink",
  "aurelia-estates",
  "elan-skin",
]);

const RSC_HEADERS = [
  "rsc",
  "next-router-state-tree",
  "next-router-prefetch",
  "next-router-segment-prefetch",
  "next-url",
] as const;

function stripRsc(request: NextRequest) {
  const headers = new Headers(request.headers);
  for (const name of RSC_HEADERS) {
    headers.delete(name);
  }
  return headers;
}

function withRscOverride(response: NextResponse) {
  response.headers.set(
    "x-middleware-override-headers",
    RSC_HEADERS.join(","),
  );
  for (const name of RSC_HEADERS) {
    response.headers.set(`x-middleware-request-${name}`, "");
  }
  return response;
}

function withPathname(request: NextRequest, response: NextResponse) {
  // Expose pathname to Server Components (SiteShell) without a client gate.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  const next = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.forEach((value, key) => {
    next.headers.set(key, value);
  });
  return next;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const parts = pathname.split("/").filter(Boolean);

  if (parts.length > 0 && DEMOS.has(parts[0]!)) {
    const headers = stripRsc(request);
    headers.set("x-pathname", pathname);
    const leaf = parts[parts.length - 1] ?? "";

    if (leaf.includes(".")) {
      const assetUrl = request.nextUrl.clone();
      return withRscOverride(
        NextResponse.rewrite(assetUrl, { request: { headers } }),
      );
    }

    const url = request.nextUrl.clone();
    if (parts.length === 1) {
      url.pathname = `/${parts[0]}/index.html`;
    } else {
      url.pathname = `${pathname.replace(/\/$/, "")}.html`;
    }
    return withRscOverride(
      NextResponse.rewrite(url, { request: { headers } }),
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
