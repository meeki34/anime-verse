import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import axios from "axios";

export async function GET() {
  const token = (await cookies()).get("mal_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const userResponse = await axios.get("https://api.myanimelist.net/v2/users/@me", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const user = userResponse.data;

    const userAnimeListStatsResponse = await axios.get(
      `https://api.myanimelist.net/v2/users/${user.id}/@me/statistics`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const stats = userAnimeListStatsResponse.data;

    return NextResponse.json({
      id: user.id,
      name: user.name,
      image: user.images.webp.image_url,
      statistics: {
        anime: {
          daysWatched: stats.anime.days_spent_watching,
          episodesWatched: stats.anime.num_items_watched,
          meanScore: stats.anime.mean_score,
          numWatched: stats.anime.num_items_watched,
          rewatched: stats.anime.num_items_rewatched,
          total: stats.anime.num_items,
          watching: stats.anime.num_items_watching,
          completed: stats.anime.num_items_completed,
          onHold: stats.anime.num_items_on_hold,
          dropped: stats.anime.num_items_dropped,
          planToWatch: stats.anime.num_items_planning_to_watch,
        },
      },
    });
  } catch (error) {
    console.error("User Profile Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch user profile" },
      { status: 500 }
    );
  }
}
