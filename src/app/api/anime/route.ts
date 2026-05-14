import { NextResponse } from "next/server";
import axios from "axios";

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

interface JikanGenre {
  name: string;
}

interface JikanAnime {
  mal_id: number;
  title: string;
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
  synopsis: string;
  type: string;
  episodes: number;
  score: number;
  status: string;
  genres: JikanGenre[];
  ranking: number;
}

interface JikanPagination {
  current_page: number;
  last_page: number;
  items: { total: number };
}

interface JikanResponse {
  data: JikanAnime[];
  pagination: JikanPagination;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const type = searchParams.get("type") || "";
  const genres = searchParams.get("genres") || "";
  const score = parseFloat(searchParams.get("score") || "0");
  const status = searchParams.get("status") || "";

  try {
    const hasFilters = query || type || genres || score > 0 || status;
    let apiUrl: string;

    if (hasFilters) {
      apiUrl = `${JIKAN_BASE_URL}/anime?page=${page}&limit=20`;
      if (query) apiUrl += `&q=${encodeURIComponent(query)}`;
      if (type) apiUrl += `&type=${type}`;
      if (genres) apiUrl += `&genres=${genres}`;
      if (score > 0) apiUrl += `&score=${score}`;
      if (status) apiUrl += `&status=${status}`;
    } else {
      apiUrl = `${JIKAN_BASE_URL}/top/anime?page=${page}&limit=24`;
    }

    const response = await axios.get<JikanResponse>(apiUrl);
    const animeList = response.data.data.map((anime) => ({
      id: anime.mal_id,
      title: anime.title,
      image: anime.images?.webp?.image_url || anime.images?.jpg?.image_url || "",
      synopsis: anime.synopsis,
      type: anime.type,
      episodes: anime.episodes,
      score: anime.score,
      status: anime.status,
      genres: anime.genres.map((g) => g.name),
      ranking: anime.ranking,
    }));

    return NextResponse.json({
      data: animeList,
      pagination: {
        current: response.data.pagination.current_page,
        last: response.data.pagination.last_page,
        total: response.data.pagination.items.total,
      },
    });
  } catch (error) {
    console.error("Anime Search Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch anime data" },
      { status: 500 }
    );
  }
}
