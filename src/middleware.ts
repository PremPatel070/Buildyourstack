import { NextRequest, NextResponse } from "next/server";

/**
 * Early gate for /api/* — method allowlist + empty-UA scrapers.
 * Origin / rate limits / body validation live in route handlers (apiSecurity).
 */
export function middleware(req: NextRequest) {
  if (req.method === "OPTIONS") {
    return new NextResponse(null, { status: 204 });
  }

  if (req.method !== "POST") {
    return NextResponse.json(
      { error: "method_not_allowed", message: "Only POST is allowed." },
      { status: 405, headers: { Allow: "POST" } },
    );
  }

  const ua = req.headers.get("user-agent")?.trim();
  if (!ua) {
    return NextResponse.json(
      { error: "forbidden", message: "Request not allowed." },
      { status: 403 },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
