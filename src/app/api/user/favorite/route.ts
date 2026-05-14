import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { toggleFavorite } from "@/lib/db";
import { emit } from "@/lib/events";

async function resolveUser(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) user = await getUserFromCookies();
  return user;
}

export async function POST(request: NextRequest) {
  const user = await resolveUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { mal_id } = body;

    if (!mal_id) {
      return NextResponse.json(
        { error: "mal_id is required" },
        { status: 400 }
      );
    }

    const result = toggleFavorite(user.userId, mal_id);

    if (!result) {
      return NextResponse.json(
        { error: "Anime not found in your list" },
        { status: 404 }
      );
    }

    emit("list:favorite", {
      userId: user.userId,
      username: user.username,
      malId: mal_id,
    });

    return NextResponse.json({ message: "Favorite toggled" });
  } catch (error) {
    console.error("Toggle favorite error:", error);
    return NextResponse.json(
      { error: "Failed to toggle favorite" },
      { status: 500 }
    );
  }
}
