/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

// Initialize Redis
const redis = new Redis({
  url: process.env.TOSS_KV_REST_API_URL || "",
  token: process.env.TOSS_KV_REST_API_TOKEN || "",
});

const CACHE_KEY = "token_price";
const CACHE_TTL = 30 * 60;

export const runtime = "edge";
export const dynamic = "force-dynamic";

async function fetchTokenPrice() {
  const addr = process.env.TOKEN_ADDR || "";
  const response = await fetch(
    `https://pro-api.coingecko.com/api/v3/simple/token_price/base?contract_addresses=${addr}&vs_currencies=eth`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        "x-cg-pro-api-key": process.env.COINGECKO_API_KEY || "",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch token price");
  }

  const data = await response.json();
  return data[addr]?.eth;
}

export async function GET(request: Request) {
  if (
    request.headers.get("Authorization") !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const price = await fetchTokenPrice();
    if (price) {
      await redis.set(CACHE_KEY, price, { ex: CACHE_TTL });
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
