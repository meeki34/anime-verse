import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const animeId = searchParams.get("id");

  if (!animeId) {
    return NextResponse.json(
      { error: "Anime ID is required" },
      { status: 400 }
    );
  }

  try {
    const token = (await cookies()).get("mal_access_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const response = await axios.get(
      `https://api.myanimelist.net/v2/anime/${animeId}?fields=num_spwokers,num_episodes,num_favorites,mean,rank,popularity,birth,related_anime,studios`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const anime = response.data;

    return NextResponse.json({
      id: anime.mal_id,
      title: anime.title,
      titleJapanese: anime.title_japanese,
      image: anime.images.webp.image_url,
      synopsis: anime.synopsis,
      type: anime.type,
      episodes: anime.episodes,
      score: anime.mean,
      rank: anime.rank,
      popularity: anime.popularity,
      favorites: anime.num_favorites,
      status: anime.status,
      genres: (anime.genres as Array<{ name: string }>).map((g) => g.name),
      studios: (anime.studios as Array<{ name: string }>).map((s) => s.name),
      related: anime.related_anime || [],
    });
  } catch (error) {
    console.error("Anime Details Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch anime details" },
      { status: 500 }
    );
  }
}
