import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { getSimilarUsers } from "@/lib/db";

async function resolveUser(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) user = await getUserFromCookies();
  return user;
}

export async function GET(request: NextRequest) {
  const user = await resolveUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const similar = getSimilarUsers(user.userId);

    return NextResponse.json({
      data: similar,
    });
  } catch (error) {
    console.error("Similar users error:", error);
    return NextResponse.json(
      { error: "Failed to find similar users" },
      { status: 500 }
    );
  }
}
