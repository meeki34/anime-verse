import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { pinDiscussion } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getUserFromCookies();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { discussionId, isPinned } = body;

    if (!discussionId) {
      return NextResponse.json(
        { error: "Discussion ID is required" },
        { status: 400 }
      );
    }

    await pinDiscussion(discussionId, isPinned);

    return NextResponse.json({
      message: isPinned ? "Discussion pinned" : "Discussion unpinned",
      discussionId,
      isPinned,
    });
  } catch (error) {
    console.error("Pin discussion error:", error);
    return NextResponse.json(
      { error: "Failed to pin discussion" },
      { status: 500 }
    );
  }
}
