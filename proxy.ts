import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "./src/i18n/routing";

const handleIntl = createMiddleware(routing);

export function proxy(request: NextRequest) {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const host = request.headers.get("host") || request.nextUrl.host;
  const isLocalhost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);

  if (
    process.env.NODE_ENV === "production" &&
    !isLocalhost &&
    forwardedProto === "http"
  ) {
    const httpsUrl = request.nextUrl.clone();
    httpsUrl.protocol = "https:";
    httpsUrl.host = host;
    httpsUrl.port = "";
    return NextResponse.redirect(httpsUrl, 301);
  }

  if (request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  return handleIntl(request);
}

export default proxy;

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
