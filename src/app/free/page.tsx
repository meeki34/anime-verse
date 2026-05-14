"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/app/component/Header";
import SkeletonCard from "@/app/component/SkeletonCard";

interface FreeAnimeItem {
  mal_id: number;
  title: string;
  image: string;
  score: number;
  type: string;
  episodes: number;
  synopsis: string;
  genres: string[];
  channel: string;
  channelUrl: string;
  note: string;
}

export default function FreeAnimePage() {
  const [list, setList] = useState<FreeAnimeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/anime/free")
      .then((r) => r.json())
      .then((d) => setList(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight text-white mb-2">
            Free Anime on YouTube
          </h1>
          <p className="text-[#6b7280] max-w-2xl">
            Watch full episodes and series for free on official YouTube channels.
            No subscription needed. Availability varies by region. Check out our featured picks below or browse the channels directly for their full catalogs!
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {[
            { name: "Crunchyroll", url: "https://www.youtube.com/@Crunchyroll", color: "bg-orange-600" },
            { name: "Muse Asia", url: "https://www.youtube.com/@MuseAsia", color: "bg-red-600" },
            { name: "Ani-One Asia", url: "https://www.youtube.com/@AniOneAsia", color: "bg-blue-600" },
            { name: "GundamInfo", url: "https://www.youtube.com/@GundamInfo", color: "bg-yellow-600" },
            { name: "VIZ Media", url: "https://www.youtube.com/@VIZMedia", color: "bg-red-800" },
            { name: "Pokémon", url: "https://www.youtube.com/@pokemon", color: "bg-blue-500" },
          ].map((ch) => (
            <a
              key={ch.name}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${ch.color} hover:opacity-90 transition-opacity rounded-xl p-3 flex flex-col items-center justify-center text-center gap-2`}
            >
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              <div>
                <p className="text-white font-bold text-xs">{ch.name}</p>
              </div>
            </a>
          ))}
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#2d1f4e] pb-2">Featured Free Series</h2>

        {loading ? (
          <SkeletonCard count={6} />
        ) : list.length === 0 ? (
          <div className="text-center py-20 bg-[#1a1025] rounded-xl border border-[#2d1f4e]">
            <p className="text-gray-400 text-lg">No free anime listed</p>
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((item) => (
              <div
                key={item.mal_id}
                className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all overflow-hidden"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-48 flex-shrink-0">
                    <div
                      className="w-full h-48 md:h-full bg-cover bg-center"
                      style={{ backgroundImage: `url('${item.image}')` }}
                    />
                  </div>
                  <div className="flex-1 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="text-xl font-bold text-white">{item.title}</h3>
                        {item.score > 0 && (
                          <span className="bg-yellow-500/90 text-black text-xs font-bold px-2 py-1 rounded flex-shrink-0">
                            {item.score}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {item.genres?.slice(0, 3).map((g) => (
                          <span key={g} className="text-xs text-violet-300 border border-violet-500/30 rounded-full px-2.5 py-0.5">{g}</span>
                        ))}
                        {item.type && (
                          <span className="text-xs text-gray-400 border border-[#2d1f4e] rounded-full px-2.5 py-0.5">{item.type}</span>
                        )}
                        <span className="text-xs text-gray-400 border border-[#2d1f4e] rounded-full px-2.5 py-0.5">{item.episodes} ep</span>
                      </div>
                      <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                        {item.synopsis}
                      </p>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-green-400 text-xs font-semibold">{item.note}</span>
                      </div>
                    </div>
                    <div className="flex gap-3 flex-wrap">
                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item.title + " full episodes " + item.channel)}&sp=EgIQAw%253D%253D`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                        Watch Playlist
                      </a>
                      <Link
                        href={`/anime/${item.mal_id}`}
                        className="inline-flex items-center gap-2 bg-[#0f0a1a] border border-[#2d1f4e] hover:border-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
