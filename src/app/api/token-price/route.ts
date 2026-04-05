/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { headers } from 'next/headers'
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.TOSS_KV_REST_API_URL || '',
  token: process.env.TOSS_KV_REST_API_TOKEN || '',
});
const CACHE_KEY = 'token_price';
const CACHE_TTL = 30 * 60;

async function fetchTokenPrice() {
  const cid = "usd-coin"
  const response = await fetch(
    `https://pro-api.coingecko.com/api/v3/simple/price?vs_currencies=eth&ids=${cid}`,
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
  const price = data[cid]?.eth;

  if (!price) {
    throw new Error("Token price not found");
  }
  return price;
}

export async function GET() {
  try {
    // Get request headers
    const headersList = await headers()
    const xRequestedWith = headersList.get('x-requested-with')
    
    // Verify if it's XHR request
    if (xRequestedWith !== 'XMLHttpRequest') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 403 })
    }

    // Get price from cache
    let price = await redis.get(CACHE_KEY);
    // console.log("fetched from cache: ", price);

    if (!price) {
      price = await fetchTokenPrice();
      // console.log("fetched from api: ", price);
      await redis.set(CACHE_KEY, price, { ex: CACHE_TTL });
    }

    return NextResponse.json({
      success: true,
      price,
    });
  } catch (error: any) {
    console.error("获取token价格失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
