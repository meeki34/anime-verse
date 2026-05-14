import { NextResponse } from "next/server";
import { getUserListPublic } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const result = await getUserListPublic(username);

    if (!result) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const list = result.list;
    const overview = {
      total: list.length,
      favorites: list.filter((item) => item.is_favorite).length,
      watching: list.filter((item) => item.status === "watching").length,
      completed: list.filter((item) => item.status === "completed").length,
      plan_to_watch: list.filter((item) => item.status === "plan_to_watch").length,
      dropped: list.filter((item) => item.status === "dropped").length,
      total_episodes: list.reduce(
        (sum, item) => sum + (Number(item.episodes_watched) || 0),
        0
      ),
    };

    return NextResponse.json({ user: result.user, overview, list });
  } catch (error) {
    console.error("Get public list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch public list" },
      { status: 500 }
    );
  }
}
