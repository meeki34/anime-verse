import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function GET(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) {
    user = await getUserFromCookies();
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden - Admin only" }, { status: 403 });
  }

  try {
    const database = getDatabase();

    const userCount = (database.prepare(
      `SELECT COUNT(*) as count FROM users`
    ).get() as { count: number }).count;

    const discussionCount = (database.prepare(
      `SELECT COUNT(*) as count FROM discussions`
    ).get() as { count: number }).count;

    const animeCount = (database.prepare(
      `SELECT COUNT(*) as count FROM anime_list`
    ).get() as { count: number }).count;

    return NextResponse.json({
      stats: {
        totalUsers: userCount,
        totalDiscussions: discussionCount,
        totalAnime: animeCount,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
