import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "cosmic-galaxy-academy-web",
    timestamp: new Date().toISOString()
  });
}
