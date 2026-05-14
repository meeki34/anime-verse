import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { removeFromUserList } from "@/lib/db";

async function resolveUser(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) user = await getUserFromCookies();
  return user;
}

export async function DELETE(request: NextRequest) {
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

    await removeFromUserList(user.userId, mal_id);

    return NextResponse.json({ message: "Anime removed from list" });
  } catch (error) {
    console.error("Remove from list error:", error);
    return NextResponse.json(
      { error: "Failed to remove anime" },
      { status: 500 }
    );
  }
}
