import { NextResponse } from "next/server";
import { askGroundedCompanion } from "@academy/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await askGroundedCompanion(body);
    return NextResponse.json(response);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
