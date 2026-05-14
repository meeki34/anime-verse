import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { deleteDiscussion } from "@/lib/db";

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
    const { discussionId } = body;

    if (!discussionId) {
      return NextResponse.json(
        { error: "Discussion ID is required" },
        { status: 400 }
      );
    }

    await deleteDiscussion(discussionId);

    return NextResponse.json({
      message: "Discussion deleted",
      discussionId,
    });
  } catch (error) {
    console.error("Delete discussion error:", error);
    return NextResponse.json(
      { error: "Failed to delete discussion" },
      { status: 500 }
    );
  }
}
