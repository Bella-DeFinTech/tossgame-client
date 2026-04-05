/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { generateAITips } from "../ai/claude";

export async function POST(request: Request) {
  try {
    const userData = await request.json();
    const result = await generateAITips(userData);
    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Error generating AI tips:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
