import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, getUserFromCookies } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import axios from "axios";

interface JikanEntry {
  mal_id: number;
  title: string;
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
}

interface JikanRec {
  entry: JikanEntry;
  content?: string;
}

interface JikanDetail {
  score: number;
  synopsis: string;
  type: string;
  episodes: number;
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
}

interface RecEntry {
  mal_id: number;
  title: string;
  image: string;
  score: number;
  recs: number;
  synopsis?: string;
  type?: string;
  episodes?: number;
}

async function resolveUser(request: NextRequest) {
  let user = getUserFromRequest(request);
  if (!user) user = await getUserFromCookies();
  return user;
}

const JIKAN = "https://api.jikan.moe/v4";

export async function GET(request: NextRequest) {
  const user = await resolveUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const database = getDatabase();
    const rows = database.prepare(
      `SELECT mal_id FROM anime_list WHERE user_id = ? ORDER BY score DESC LIMIT 15`
    ).all(user.userId) as { mal_id: number }[];

    if (rows.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const userMalIds = new Set(rows.map((r) => r.mal_id));

    const recMap = new Map<number, RecEntry>();

    const results = await Promise.allSettled(
      rows.slice(0, 10).map((r) =>
        axios
          .get(`${JIKAN}/anime/${r.mal_id}/recommendations`)
          .then((res) => res.data.data as JikanRec[])
          .catch(() => [] as JikanRec[])
      )
    );

    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      const recs = result.value;
      for (const rec of recs.slice(0, 5)) {
        const entry = rec.entry;
        if (!entry || userMalIds.has(entry.mal_id)) continue;

        const existing = recMap.get(entry.mal_id);
        if (existing) {
          existing.recs += 1;
        } else {
          recMap.set(entry.mal_id, {
            mal_id: entry.mal_id,
            title: entry.title,
            image:
              entry.images?.webp?.image_url ||
              entry.images?.jpg?.image_url ||
              "",
            score: 0,
            recs: 1,
            synopsis: rec.content || "",
          });
        }
      }
    }

    const sorted = [...recMap.values()]
      .sort((a, b) => b.recs - a.recs || (b.score || 0) - (a.score || 0))
      .slice(0, 12);

    const details = await Promise.allSettled(
      sorted.slice(0, 6).map((item) =>
        axios
          .get(`${JIKAN}/anime/${item.mal_id}`)
          .then((res) => res.data.data as JikanDetail)
          .catch(() => null)
      )
    );

    details.forEach((result, i) => {
      if (result.status === "fulfilled" && result.value && sorted[i]) {
        const d = result.value;
        sorted[i].score = d.score || 0;
        sorted[i].synopsis = d.synopsis || "";
        sorted[i].type = d.type || "";
        sorted[i].episodes = d.episodes || 0;
        if (!sorted[i].image && d.images) {
          sorted[i].image = d.images?.webp?.image_url || d.images?.jpg?.image_url || "";
        }
      }
    });

    return NextResponse.json({
      data: sorted,
      basedOn: rows.length,
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
