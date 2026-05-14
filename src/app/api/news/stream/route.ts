import { NextRequest } from "next/server";
import axios from "axios";
import type { JikanAnime } from "@/types";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  image?: string;
}

const clients: Set<ReadableStreamDefaultController> = new Set();
let lastNews: NewsItem[] = [];

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)));
}

function parseRSS(xml: string, sourceName: string): NewsItem[] {
  const items: NewsItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "";
    const link = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1]?.trim() || "";
    const description = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1]?.trim() || "";
    const pubDate = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1]?.trim() || new Date().toISOString();

    const imageMatch = (str: string): string | undefined => {
      const m = str.match(/(?:url|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/i);
      return m?.[1] || m?.[2] || m?.[3] || undefined;
    };

    const imageTag = (
      block.match(/<media:content[^>]*/i)?.[0] ||
      block.match(/<media:thumbnail[^>]*/i)?.[0] ||
      block.match(/<enclosure[^>]*/i)?.[0] ||
      block.match(/<img[^>]*>/i)?.[0] ||
      description.match(/<img[^>]*>/i)?.[0] ||
      ""
    );
    const image = imageMatch(imageTag) || undefined;

    if (title && link) {
      const cleanTitle = decodeEntities(title).replace(/<[^>]*>/g, "");
      const cleanDesc = decodeEntities(description).replace(/<[^>]*>/g, "").substring(0, 200);
      items.push({
        id: `${sourceName}-${items.length}-${Date.now()}`,
        title: cleanTitle,
        description: cleanDesc,
        url: link,
        publishedAt: pubDate,
        source: sourceName,
        image,
      });
    }
  }

  return items;
}

async function fetchAnimeNews(): Promise<NewsItem[]> {
  try {
    const sources = [
      { url: "https://www.animenewsnetwork.com/news/rss.xml", name: "Anime News Network" },
      { url: "https://www.crunchyroll.com/news/rss.xml", name: "Crunchyroll" },
    ];

    const newsItems: NewsItem[] = [];

    for (const source of sources) {
      try {
        const response = await axios.get(source.url, { timeout: 8000 });
        const parsed = parseRSS(response.data, source.name);
        newsItems.push(...parsed);
      } catch (error) {
        console.error(`Failed to fetch from ${source.url}:`, error);
      }
    }

    if (newsItems.length === 0) {
      const jikanResponse = await axios.get("https://api.jikan.moe/v4/top/anime", { timeout: 5000 });
      const topAnime = jikanResponse.data.data?.slice(0, 10) || [];

      topAnime.forEach((anime: JikanAnime, index: number) => {
        newsItems.push({
          id: `jikan-${anime.mal_id}`,
          title: `${anime.title} - Top Anime Ranking #${index + 1}`,
          description: (anime.synopsis || "No description available").substring(0, 200),
          url: `https://myanimelist.net/anime/${anime.mal_id}`,
          publishedAt: new Date().toISOString(),
          source: "MyAnimeList",
          image: anime.images?.webp?.image_url,
        });
      });
    }

    return newsItems.slice(0, 20);
  } catch (error) {
    console.error("Error fetching anime news:", error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      clients.add(controller);

      fetchAnimeNews().then((news) => {
        lastNews = news;
        const data = `data: ${JSON.stringify({ type: "initial", data: news })}\n\n`;
        controller.enqueue(new TextEncoder().encode(data));
      });

      const interval = setInterval(async () => {
        try {
          const news = await fetchAnimeNews();

          const hasNewItems = news.some(
            (item) => !lastNews.some((old) => old.id === item.id)
          );

          if (hasNewItems) {
            lastNews = news;
            const data = `data: ${JSON.stringify({ type: "update", data: news })}\n\n`;
            controller.enqueue(new TextEncoder().encode(data));
          }
        } catch (error) {
          console.error("Error in news stream interval:", error);
        }
      }, 30000);

      request.signal.addEventListener("abort", () => {
        clearInterval(interval);
        clients.delete(controller);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
