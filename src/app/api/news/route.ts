import { NextResponse } from "next/server";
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
    
    let imageUrl: string | undefined;

    // Check for media:thumbnail or media:content with url attribute
    const mediaAttrMatch = block.match(/<(?:media:thumbnail|media:content)[^>]+url\s*=\s*["']([^"']+)["']/i);
    if (mediaAttrMatch) {
      imageUrl = mediaAttrMatch[1];
    } else {
      // Check for media:thumbnail or media:content as text content (MyAnimeList style)
      const mediaTextMatch = block.match(/<(?:media:thumbnail|media:content)[^>]*>([\s\S]*?)<\/(?:media:thumbnail|media:content)>/i);
      if (mediaTextMatch && mediaTextMatch[1].trim().startsWith("http")) {
        imageUrl = mediaTextMatch[1].trim();
      } else {
        // Check for enclosure
        const enclosureMatch = block.match(/<enclosure[^>]+url\s*=\s*["']([^"']+)["']/i);
        if (enclosureMatch) {
          imageUrl = enclosureMatch[1];
        } else {
          // Check for img tag in description
          const imgMatch = description.match(/<img[^>]+src\s*=\s*["']([^"']+)["']/i);
          if (imgMatch) {
            imageUrl = imgMatch[1];
          }
        }
      }
    }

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
        image: imageUrl,
      });
    }
  }

  return items;
}

async function fetchAnimeNews(): Promise<NewsItem[]> {
  try {
    const sources = [
      { url: "https://myanimelist.net/rss/news.xml", name: "MyAnimeList News" },
      { url: "https://www.animenewsnetwork.com/news/rss.xml", name: "Anime News Network" },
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

    // Fallback: Jikan API top anime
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
          source: "MyAnimeList Fallback",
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

export async function GET() {
  try {
    const news = await fetchAnimeNews();

    return NextResponse.json({
      data: {
        news,
        sources: [...new Set(news.map((n) => n.source))],
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("News Fetch Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}
