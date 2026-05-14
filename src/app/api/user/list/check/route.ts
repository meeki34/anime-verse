import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { getAnimeInList } from "@/lib/db";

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

  const { searchParams } = new URL(request.url);
  const malId = parseInt(searchParams.get("mal_id") || "", 10);

  if (!malId) {
    return NextResponse.json(
      { error: "mal_id query param is required" },
      { status: 400 }
    );
  }

  try {
    const result = getAnimeInList(user.userId, malId);

    return NextResponse.json({
      inList: !!result,
      status: result?.status || null,
      score: result?.score || 0,
      episodes_watched: result?.episodes_watched || 0,
      is_favorite: !!result?.is_favorite,
    });
  } catch (error) {
    console.error("Check list error:", error);
    return NextResponse.json(
      { error: "Failed to check list" },
      { status: 500 }
    );
  }
}
