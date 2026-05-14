import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { getUserList, addToUserList } from "@/lib/db";
import { emit } from "@/lib/events";

async function resolveUser(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) {
    user = await getUserFromCookies();
  }
  return user;
}

export async function GET(request: NextRequest) {
  const user = await resolveUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const list = await getUserList(user.userId);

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

    return NextResponse.json({
      message: "MyList overview",
      overview,
      list,
    });
  } catch (error) {
    console.error("Get list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch list" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await resolveUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { mal_id, title, image, status, episodes_watched, score } = body;

    if (!mal_id || !title) {
      return NextResponse.json(
        { error: "mal_id and title are required" },
        { status: 400 }
      );
    }

    await addToUserList(
      user.userId,
      mal_id,
      title,
      image || "",
      status || "watching",
      episodes_watched || 0,
      score || 0
    );

    emit("list:update", {
      userId: user.userId,
      username: user.username,
      malId: mal_id,
      title,
      status: status || "watching",
    });

    return NextResponse.json({
      message: "Anime added to list",
    });
  } catch (error) {
    console.error("Add to list error:", error);
    return NextResponse.json(
      { error: "Failed to update list" },
      { status: 500 }
    );
  }
}