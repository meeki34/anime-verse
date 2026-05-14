import { NextResponse } from "next/server";
import axios from "axios";

const JIKAN = "https://api.jikan.moe/v4";

interface JikanEntry {
  mal_id: number;
  title: string;
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
}

interface JikanGenre {
  mal_id: number;
  name: string;
}

interface JikanDetail {
  score: number;
  type: string;
  episodes: number;
  synopsis: string;
  genres?: JikanGenre[];
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
}

interface JikanRec {
  entry: JikanEntry;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") || "", 10);

  if (!id) {
    return NextResponse.json(
      { error: "Anime ID is required" },
      { status: 400 }
    );
  }

  try {
    const [recRes, detailRes] = await Promise.allSettled([
      axios.get(`${JIKAN}/anime/${id}/recommendations`),
      axios.get(`${JIKAN}/anime/${id}`),
    ]);

    const recs: JikanRec[] =
      recRes.status === "fulfilled" ? recRes.value.data.data || [] : [];
    const anime: JikanDetail | null =
      detailRes.status === "fulfilled" ? detailRes.value.data.data : null;

    const genreIds = new Set(
      (anime?.genres || []).map((g) => g.mal_id)
    );

    const similar: Array<{
      mal_id: number;
      title: string;
      image: string;
      score?: number;
      type?: string;
      episodes?: number;
      synopsis?: string;
      sharedGenres?: string[];
    }> = recs.slice(0, 10).map((r) => r.entry).filter(Boolean).map((entry) => ({
      mal_id: entry.mal_id,
      title: entry.title,
      image:
        entry.images?.webp?.image_url || entry.images?.jpg?.image_url || "",
    }));

    const details = await Promise.allSettled(
      similar.slice(0, 6).map((item) =>
        axios
          .get(`${JIKAN}/anime/${item.mal_id}`)
          .then((res) => res.data.data as JikanDetail)
          .catch(() => null)
      )
    );

    details.forEach((result, i) => {
      if (result.status === "fulfilled" && result.value && similar[i]) {
        const d = result.value;
        similar[i].score = d.score || 0;
        similar[i].type = d.type || "";
        similar[i].episodes = d.episodes || 0;
        similar[i].synopsis = d.synopsis || "";
        if (!similar[i].image && d.images) {
          similar[i].image = d.images?.webp?.image_url || d.images?.jpg?.image_url || "";
        }
        similar[i].sharedGenres = (d.genres || [])
          .filter((g) => genreIds.has(g.mal_id))
          .map((g) => g.name);
      }
    });

    return NextResponse.json({ data: similar, basedOn: anime?.type || "" });
  } catch (error) {
    console.error("Similar anime error:", error);
    return NextResponse.json(
      { error: "Failed to fetch similar anime" },
      { status: 500 }
    );
  }
}
