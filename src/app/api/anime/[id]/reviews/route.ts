import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import axios from "axios";



export async function POST(request: Request) {
  const token = (await cookies()).get("mal_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const { animeId, content, rating, isSpoiler } = await request.json();

    if (!animeId || !content) {
      return NextResponse.json(
        { error: "Anime ID, title, and content are required" },
        { status: 400 }
      );
    }

    await axios.post(
      `https://api.myanimelist.net/v2/anime/${animeId}/reviews`,
      {
        text: content,
        rating,
        is_spoiler: isSpoiler || false,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({
      message: "Review posted successfully",
    });
  } catch (error) {
    console.error("Post Review Error:", error);
    return NextResponse.json(
      { error: "Failed to post review" },
      { status: 500 }
    );
  }
}
