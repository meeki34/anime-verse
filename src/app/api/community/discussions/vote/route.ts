import { NextResponse } from "next/server";
import { voteOnDiscussion } from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getUserFromCookies();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { discussionId, direction } = await request.json();

    if (!discussionId || (direction !== 'up' && direction !== 'down')) {
      return NextResponse.json(
        { error: "Invalid discussionId or direction" },
        { status: 400 }
      );
    }

    await voteOnDiscussion(discussionId, direction);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Vote error:", error);
    return NextResponse.json(
      { error: "Failed to vote" },
      { status: 500 }
    );
  }
}
