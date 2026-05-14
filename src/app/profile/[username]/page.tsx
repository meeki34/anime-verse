"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Header from "@/app/component/Header";

interface PublicAnimeItem {
  mal_id: number;
  title: string;
  image: string | null;
  status: string;
  episodes_watched: number;
  score: number;
  is_favorite: number;
  updated_at: string;
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const [profileUser, setProfileUser] = useState<{
    id: string;
    username: string;
  } | null>(null);
  const [list, setList] = useState<PublicAnimeItem[]>([]);
  const [overview, setOverview] = useState({
    total: 0,
    favorites: 0,
    watching: 0,
    completed: 0,
    plan_to_watch: 0,
    dropped: 0,
    total_episodes: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch(`/api/user/public/${username}`)
      .then((res) => {
        if (!res.ok) throw new Error("User not found");
        return res.json();
      })
      .then((data) => {
        setProfileUser(data.user);
        setList(data.list || []);
        setOverview(data.overview);
      })
      .catch(() => setError("User not found"))
      .finally(() => setIsLoading(false));
  }, [username]);

  const filteredList = list.filter((item) => {
    if (filter === "all") return true;
    if (filter === "favorites") return item.is_favorite;
    return item.status === filter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <main className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">User Not Found</h1>
          <p className="text-[#6b7280] mb-6">{error}</p>
          <Link
            href="/users"
            className="bg-violet-600 text-white px-6 py-2 rounded-lg hover:bg-violet-700 transition-colors"
          >
            Browse Users
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {profileUser?.username}&apos;s Anime List
              </h1>
              <p className="text-[#6b7280]">
                {overview.total} anime tracked
                {overview.favorites > 0 && ` · ${overview.favorites} favorites`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Total Anime</p>
            <p className="text-4xl font-bold">{overview.total}</p>
          </div>
          <div className="bg-gradient-to-r from-pink-600 to-rose-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Favorites</p>
            <p className="text-4xl font-bold">{overview.favorites}</p>
          </div>
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Completed</p>
            <p className="text-4xl font-bold">{overview.completed}</p>
          </div>
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Episodes Watched</p>
            <p className="text-4xl font-bold">{overview.total_episodes}</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "all", label: "All" },
            { key: "favorites", label: "Favorites" },
            { key: "watching", label: "Watching" },
            { key: "completed", label: "Completed" },
            { key: "plan_to_watch", label: "Plan to Watch" },
            { key: "dropped", label: "Dropped" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filter === key
                  ? "bg-violet-600 text-white"
                  : "bg-[#0f0a1a] text-gray-300 hover:bg-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredList.length === 0 ? (
          <div className="text-center py-12 bg-[#1a1025]/50 rounded-xl border border-[#2d1f4e]">
            <p className="text-[#6b7280] text-lg">
              No anime in this category
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredList.map((item) => (
              <div
                key={item.mal_id}
                className="bg-[#1a1025] rounded-xl overflow-hidden border border-[#2d1f4e] hover:border-violet-500/50 transition-all duration-300 group"
              >
                <div className="relative aspect-[2/3] overflow-hidden">
                  <div
                    className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-300"
                    style={{
                      backgroundImage: `url('${item.image || "https://cdn.myanimelist.net/images/anime/1613/142655.jpg"}')`,
                    }}
                  />
                  {item.is_favorite ? (
                    <div className="absolute top-2 right-2 bg-pink-600 rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
                      <span className="text-white text-sm">❤️</span>
                    </div>
                  ) : null}
                  {item.score > 0 && (
                    <div className="absolute bottom-2 left-2 bg-violet-600 text-white px-2 py-1 rounded text-xs font-bold">
                      {item.score}/10
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <Link
                    href={`/anime/${item.mal_id}`}
                    className="text-white font-semibold text-sm hover:text-violet-400 transition-colors line-clamp-1 block"
                  >
                    {item.title}
                  </Link>
                  <p className="text-[#6b7280] text-xs mt-1 capitalize">
                    {item.status.replace(/_/g, " ")}
                    {item.episodes_watched > 0 &&
                      ` · ${item.episodes_watched} eps`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
