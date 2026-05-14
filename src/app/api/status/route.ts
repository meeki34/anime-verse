import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    message: "AnimeVerse API is running",
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
