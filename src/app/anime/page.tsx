"use client";

import { useEffect, useState } from "react";
import Header from "@/app/component/Header";
import AnimeCard from "@/app/component/AnimeCard";
import SkeletonCard from "@/app/component/SkeletonCard";

interface AnimeItem {
  id: number;
  title: string;
  image: string;
  type: string;
  episodes: number;
  score: number;
  genres: string[];
}

const GENRES = [
  { id: 1, name: "Action" }, { id: 2, name: "Adventure" }, { id: 4, name: "Comedy" },
  { id: 8, name: "Drama" }, { id: 10, name: "Fantasy" }, { id: 14, name: "Horror" },
  { id: 7, name: "Mystery" }, { id: 22, name: "Romance" }, { id: 24, name: "Sci-Fi" },
  { id: 36, name: "Slice of Life" }, { id: 30, name: "Sports" }, { id: 37, name: "Supernatural" },
];

const TYPES = [
  { value: "", label: "All" },
  { value: "tv", label: "TV" },
  { value: "movie", label: "Movie" },
  { value: "ova", label: "OVA" },
  { value: "special", label: "Special" },
];

const SCORES = [
  { value: 0, label: "Any Score" },
  { value: 7, label: "7+" },
  { value: 8, label: "8+" },
  { value: 9, label: "9+" },
];

export default function AnimeDiscoveryPage() {
  const [animeList, setAnimeList] = useState<AnimeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [genre, setGenre] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    async function fetchAnime() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("q", search);
        if (type) params.set("type", type);
        if (genre) params.set("genres", genre);
        if (minScore > 0) params.set("score", String(minScore));
        params.set("page", String(page));

        const res = await fetch(`/api/anime?${params.toString()}`);
        const data = await res.json();
        setAnimeList(data.data || []);
        setTotalPages(data.pagination?.last || 1);
        setTotal(data.pagination?.total || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnime();
  }, [search, type, genre, minScore, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const toggleFilter = <T,>(current: T, value: T, setter: (v: T) => void) => {
    setter(current === value ? ("" as T) : value);
    setPage(1);
  };

  const pageNumbers: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push("...");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pageNumbers.push(i);
    if (page < totalPages - 2) pageNumbers.push("...");
    pageNumbers.push(totalPages);
  }

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight text-white">Discover Anime</h1>
          <p className="text-[#6b7280] mt-2">Search and explore thousands of anime shows</p>
        </div>

        <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5 mb-6">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search anime..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0f0a1a] border border-[#2d1f4e] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors mb-4"
            />
          </form>

          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => toggleFilter(type, t.value, setType)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  type === t.value ? "bg-violet-600 text-white" : "bg-[#0f0a1a] text-gray-300 border border-[#2d1f4e] hover:border-violet-500"
                }`}
              >
                {t.label}
              </button>
            ))}
            <span className="w-px bg-[#2d1f4e] mx-1" />
            {GENRES.map((g) => (
              <button
                key={g.id}
                onClick={() => toggleFilter(genre, String(g.id), setGenre)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  genre === String(g.id) ? "bg-violet-600 text-white" : "bg-[#0f0a1a] text-gray-300 border border-[#2d1f4e] hover:border-violet-500"
                }`}
              >
                {g.name}
              </button>
            ))}
            <span className="w-px bg-[#2d1f4e] mx-1" />
            {SCORES.map((s) => (
              <button
                key={s.value}
                onClick={() => toggleFilter(minScore, s.value, setMinScore)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  minScore === s.value ? "bg-yellow-600 text-white" : "bg-[#0f0a1a] text-gray-300 border border-[#2d1f4e] hover:border-yellow-500"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#6b7280] font-mono">
            {total > 0 ? `${total} results` : ""}
          </p>
        </div>

        {loading ? (
          <SkeletonCard count={12} />
        ) : animeList.length === 0 ? (
          <div className="text-center py-20 bg-[#1a1025] rounded-xl border border-[#2d1f4e]">
            <p className="text-gray-400 text-lg mb-2">No anime found</p>
            <p className="text-[#6b7280] text-sm">Try different filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {animeList.map((anime) => (
              <AnimeCard
                key={anime.id}
                mal_id={anime.id}
                title={anime.title}
                image={anime.image}
                score={anime.score}
                type={anime.type}
                episodes={anime.episodes}
                genres={anime.genres}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-lg text-sm bg-[#1a1025] text-gray-300 border border-[#2d1f4e] hover:border-violet-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Prev</button>
            {pageNumbers.map((p, i) =>
              p === "..." ? (
                <span key={`dots-${i}`} className="text-[#6b7280] px-2">...</span>
              ) : (
                <button key={p} onClick={() => setPage(p as number)} className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${page === p ? "bg-violet-600 text-white" : "bg-[#1a1025] text-gray-300 border border-[#2d1f4e] hover:border-violet-500"}`}>{p}</button>
              )
            )}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 rounded-lg text-sm bg-[#1a1025] text-gray-300 border border-[#2d1f4e] hover:border-violet-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
          </div>
        )}
      </main>
    </div>
  );
}
