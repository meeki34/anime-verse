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
    const { animeId, status, score, numWatchedEpisodes } = await request.json();

    if (!animeId || !status) {
      return NextResponse.json(
        { error: "Anime ID and status are required" },
        { status: 400 }
      );
    }

    const response = await axios.patch(
      `https://api.myanimelist.net/v2/anime/${animeId}/my_list_status`,
      {
        status,
        score: score ? score : null,
        num_watched_episodes: numWatchedEpisodes || 0,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({
      message: "List updated successfully",
      status: response.data.status,
    });
  } catch (error) {
    console.error("Update List Error:", error);
    return NextResponse.json(
      { error: "Failed to update anime list" },
      { status: 500 }
    );
  }
}
