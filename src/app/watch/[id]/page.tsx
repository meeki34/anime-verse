"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Header from "@/app/component/Header";

interface TrailerData {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
}

interface StreamingEntry {
  name: string;
  url: string;
}

interface SimilarEntry {
  mal_id: number;
  title: string;
  image: string;
  score: number;
}

interface AnimeDetail {
  mal_id: number;
  url: string;
  title: string;
  title_japanese: string;
  synopsis: string;
  score: number;
  type: string;
  episodes: number;
  status: string;
  genres: Array<{ name: string }>;
  images: { jpg: { large_image_url: string } };
  trailer: TrailerData;
  streaming: StreamingEntry[];
}

export default function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [similar, setSimilar] = useState<SimilarEntry[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`https://api.jikan.moe/v4/anime/${id}/full`);
        const data = await res.json();
        setAnime(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!loading && anime) {
      fetch(`/api/anime/similar?id=${id}`)
        .then((r) => r.json())
        .then((d) => setSimilar(d.data?.slice(0, 6) || []))
        .catch(() => {});
    }
  }, [loading, anime, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500" />
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <main className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Anime not found</h1>
          <Link href="/home" className="text-violet-400 hover:text-violet-300">Go Home</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <nav className="mb-6 text-sm text-[#6b7280] font-mono">
          <Link href="/home" className="hover:text-violet-400 transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-violet-400">Watch</span>
          <span className="mx-2">/</span>
          <span className="text-white">{anime.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] overflow-hidden mb-6">
              <div className="aspect-video bg-[#0f0a1a] flex items-center justify-center relative">
                {anime.trailer?.embed_url || anime.trailer?.youtube_id ? (
                  <iframe
                    src={
                      anime.trailer.embed_url
                        ? anime.trailer.embed_url.replace("autoplay=1", "autoplay=0")
                        : `https://www.youtube.com/embed/${anime.trailer.youtube_id}`
                    }
                    className="w-full h-full"
                    allow="encrypted-media"
                    allowFullScreen
                  />
                ) : (
                  <div className="text-center p-8">
                    <svg className="w-16 h-16 text-[#2d1f4e] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <h3 className="text-white font-bold text-lg mb-2">No Trailer Available</h3>
                    <p className="text-[#6b7280] text-sm">
                      This anime does not have an official trailer on MyAnimeList.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-6 mb-6">
              <h1 className="text-2xl font-black text-white mb-2">{anime.title}</h1>
              {anime.title_japanese && (
                <p className="text-[#6b7280] text-sm mb-3 font-mono">{anime.title_japanese}</p>
              )}
              <div className="flex flex-wrap gap-2 mb-4">
                {anime.genres?.map((g) => (
                  <span key={g.name} className="text-xs text-violet-300 border border-violet-500/30 rounded-full px-3 py-1">{g.name}</span>
                ))}
                <span className="text-xs text-[#6b7280] border border-[#2d1f4e] rounded-full px-3 py-1">{anime.type}</span>
                <span className="text-xs text-yellow-400 border border-yellow-500/30 rounded-full px-3 py-1">{anime.score}</span>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed line-clamp-4">
                {anime.synopsis || "No synopsis available."}
              </p>
            </div>

            <div className="flex gap-3 flex-wrap">
              <Link
                href={`/anime/${id}`}
                className="flex items-center gap-2 bg-[#1a1025] border border-[#2d1f4e] hover:border-violet-500 text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
              >
                View Details
              </Link>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5">
              <h3 className="text-white font-bold mb-4">Streaming Platforms</h3>
              {anime.streaming && anime.streaming.length > 0 ? (
                <div className="space-y-2">
                  {anime.streaming.slice(0, 5).map((s) => (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <div className="w-8 h-8 bg-violet-600/20 rounded-lg flex items-center justify-center text-sm text-violet-400 font-bold flex-shrink-0">
                        {s.name[0]}
                      </div>
                      <span className="text-sm text-white">{s.name}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-[#6b7280] text-sm">No streaming info available</p>
              )}
              <a
                href={anime.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 mt-4 pt-4 border-t border-[#2d1f4e] text-sm text-violet-400 hover:text-violet-300 transition-colors"
              >
                View on MyAnimeList
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>

            {similar.length > 0 && (
              <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5">
                <h3 className="text-white font-bold mb-4">Similar Anime</h3>
                <div className="space-y-3">
                  {similar.map((s) => (
                    <Link
                      key={s.mal_id}
                      href={`/watch/${s.mal_id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <div className="w-10 h-14 bg-cover bg-center rounded flex-shrink-0" style={{ backgroundImage: `url('${s.image}')` }} />
                      <div className="min-w-0">
                        <p className="text-sm text-white font-semibold truncate">{s.title}</p>
                        {s.score > 0 && <p className="text-xs text-yellow-400">{s.score}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
