/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { generateChatPopup } from "../ai/claude";

export async function POST(request: Request) {
  try {
    const userData = await request.json();
    const result = await generateChatPopup(userData);
    // console.log("Generated chat popup:", result);
    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Error generating chat popup:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
