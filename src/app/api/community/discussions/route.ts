import { NextResponse } from "next/server";
import { getDiscussions, createDiscussion } from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function GET() {
  try {
    const discussions = await getDiscussions();
    return NextResponse.json({ discussions });
  } catch (error) {
    console.error("Get discussions error:", error);
    return NextResponse.json(
      { error: "Failed to fetch discussions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getUserFromCookies();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { title, content, category } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: "Title, content, and category are required" },
        { status: 400 }
      );
    }

    const discussionId = await createDiscussion(
      title,
      content,
      `@${user.username}`,
      category,
      user.userId
    );

    return NextResponse.json({
      message: "Discussion created",
      discussionId,
    });
  } catch (error) {
    console.error("Create discussion error:", error);
    return NextResponse.json(
      { error: "Failed to create discussion" },
      { status: 500 }
    );
  }
}
