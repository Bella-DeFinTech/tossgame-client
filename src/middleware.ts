import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Initialize Redis
const redis = new Redis({
  url: process.env.TOSS_KV_REST_API_URL || "",
  token: process.env.TOSS_KV_REST_API_TOKEN || "",
});

// Create rate limiter
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "10 s"), // Max 20 requests per 10 seconds
  analytics: true,
});

export async function middleware(request: NextRequest) {
  // Check if it's an API request
  if (request.nextUrl.pathname.startsWith("/api/")) {
    // Get client IP
    const forwarded = request.headers.get("x-forwarded-for");
    const ip =
      request.headers.get("x-real-ip") ??
      (forwarded ? forwarded.split(",")[0] : "127.0.0.1");
    const { success, limit, reset, remaining } = await ratelimit.limit(
      ip || "anonymous"
    );
    if (!success) {
      console.log("Too Many Requests", {
        ip,
        limit,
        reset,
        remaining,
      });
      return new NextResponse("Too Many Requests", {
        status: 429,
        headers: {
          "Retry-After": reset.toString(),
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": remaining.toString(),
        },
      });
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
