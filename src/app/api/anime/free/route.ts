import { NextResponse } from "next/server";
import axios from "axios";

const JIKAN = "https://api.jikan.moe/v4";

interface JikanData {
  mal_id: number;
  title: string;
  images?: { webp?: { image_url?: string }; jpg?: { image_url?: string } };
  score?: number;
  type?: string;
  episodes?: number;
  synopsis?: string;
  genres?: Array<{ name: string }>;
}

interface FreeEntry {
  mal_id: number;
  channel: string;
  channelUrl: string;
  note: string;
}

const FREE_ANIME: FreeEntry[] = [
  { mal_id: 16498, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Season 1 Free" },
  { mal_id: 5114, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 30230, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 35247, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 40748, channel: "Ani-One Asia", channelUrl: "https://www.youtube.com/@AniOneAsia", note: "Full series" },
  { mal_id: 269, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 37991, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 44511, channel: "Ani-One Asia", channelUrl: "https://www.youtube.com/@AniOneAsia", note: "Full series" },
  { mal_id: 38000, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 50265, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 32182, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 1535, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 38691, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 11061, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
  { mal_id: 40536, channel: "Muse Asia", channelUrl: "https://www.youtube.com/@MuseAsia", note: "Full series" },
  { mal_id: 1575, channel: "Crunchyroll", channelUrl: "https://www.youtube.com/@Crunchyroll", note: "Free on official channel" },
];

// Global cache to prevent rate-limiting on every request
let cachedData: Record<string, unknown>[] = [];
let lastFetchTime = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

function getRandomSubset(array: Record<string, unknown>[], size: number) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, size);
}

export async function GET() {
  if (cachedData.length > 0 && Date.now() - lastFetchTime < CACHE_DURATION) {
    return NextResponse.json({ data: getRandomSubset(cachedData, 9) });
  }

  try {
    const data = [];
    
    // Fetch sequentially with delay to respect Jikan's 3 req/sec limit
    for (const entry of FREE_ANIME) {
      try {
        const res = await axios.get(`${JIKAN}/anime/${entry.mal_id}`, { timeout: 8000 });
        const d = res.data.data as JikanData;
        if (d) {
          data.push({
            mal_id: d.mal_id,
            title: d.title,
            image: d.images?.webp?.image_url || d.images?.jpg?.image_url || "",
            score: d.score || 0,
            type: d.type || "",
            episodes: d.episodes || 0,
            synopsis: d.synopsis ? d.synopsis.substring(0, 200) + "..." : "",
            genres: (d.genres || []).map((g) => g.name),
            channel: entry.channel,
            channelUrl: entry.channelUrl,
            note: entry.note,
          });
        }
      } catch {
        console.error(`Failed to fetch ${entry.mal_id}`);
      }
      // Wait 350ms to avoid 429 Too Many Requests from Jikan
      await new Promise(r => setTimeout(r, 350));
    }

    if (data.length > 0) {
      cachedData = data;
      lastFetchTime = Date.now();
    }

    const returnData = data.length > 0 ? data : cachedData;
    return NextResponse.json({ data: getRandomSubset(returnData, 9) });
  } catch (error) {
    console.error("Free anime error:", error);
    return NextResponse.json(
      { error: "Failed to fetch free anime" },
      { status: 500 }
    );
  }
}
