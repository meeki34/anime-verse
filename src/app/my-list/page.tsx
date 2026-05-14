"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";
import { fireToast } from "@/app/component/Toast";

interface AnimeListItemData {
  mal_id: number;
  title: string;
  image: string | null;
  status: string;
  episodes_watched: number;
  score: number;
  is_favorite: number;
  updated_at: string;
}

interface ListOverview {
  total: number;
  favorites: number;
  watching: number;
  completed: number;
  plan_to_watch: number;
  dropped: number;
  total_episodes: number;
}

type FilterStatus = "all" | "favorites" | "watching" | "completed" | "dropped" | "plan_to_watch";

export default function MyListPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; email: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [animeList, setAnimeList] = useState<AnimeListItemData[]>([]);
  const [overview, setOverview] = useState<ListOverview | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [updating, setUpdating] = useState<number | null>(null);

  function fetchList() {
    fetch('/api/user/list')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setOverview(data.overview);
          setAnimeList(data.list || []);
        }
      })
      .catch(err => console.error("Failed to fetch list:", err));
  }

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => {
        if (!res.ok) { router.push('/auth/login'); return null; }
        return res.json();
      })
      .then(data => {
        if (data && data.authenticated) {
          setUser(data.user);
          fetchList();
        } else {
          router.push('/auth/login');
        }
      })
      .catch(() => router.push('/auth/login'))
      .finally(() => setIsLoading(false));

    const es = new EventSource('/api/user/list/stream');
    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === "update" || parsed.type === "favorite") {
          fetchList();
        }
      } catch { /* ignore */ }
    };
    es.onerror = () => es.close();

    return () => es.close();
  }, [router]);

  const handleUpdate = async (item: AnimeListItemData, newStatus: string, newScore: number) => {
    setUpdating(item.mal_id);
    try {
      await fetch("/api/user/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mal_id: item.mal_id,
          title: item.title,
          image: item.image,
          status: newStatus,
          episodes_watched: item.episodes_watched,
          score: newScore,
        }),
      });
      fetchList();
      fireToast("List updated", "success");
    } catch (err) {
      console.error("Failed to update:", err);
      fireToast("Failed to update", "error");
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (malId: number) => {
    setUpdating(malId);
    try {
      await fetch("/api/user/list/remove", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mal_id: malId }),
      });
      fetchList();
      fireToast("Removed from list", "success");
    } catch (err) {
      console.error("Failed to remove:", err);
      fireToast("Failed to remove", "error");
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleFavorite = async (malId: number) => {
    try {
      await fetch("/api/user/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mal_id: malId }),
      });
      fetchList();
      fireToast("Favorites updated", "success");
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
      fireToast("Failed to update favorite", "error");
    }
  };

  const filteredList = animeList.filter(item => {
    if (filter === "all") return true;
    if (filter === "favorites") return item.is_favorite;
    return item.status === filter;
  });

  const statusCounts = {
    all: overview?.total || 0,
    favorites: overview?.favorites || 0,
    watching: overview?.watching || 0,
    completed: overview?.completed || 0,
    plan_to_watch: overview?.plan_to_watch || 0,
    dropped: overview?.dropped || 0,
  };

  const filterLabels: { key: FilterStatus; label: string }[] = [
    { key: "all", label: "All" },
    { key: "favorites", label: "Favorites" },
    { key: "watching", label: "Watching" },
    { key: "completed", label: "Completed" },
    { key: "plan_to_watch", label: "Plan to Watch" },
    { key: "dropped", label: "Dropped" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-2 text-white">My Anime List</h1>
              <p className="text-gray-400">Your personal anime collection</p>
            </div>
            {user && (
              <div className="text-right">
                <p className="text-white font-semibold">{user.username}</p>
                <p className="text-gray-400 text-sm">{user.email}</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Total Anime</p>
            <p className="text-4xl font-bold">{overview?.total || 0}</p>
          </div>
          <div className="bg-gradient-to-r from-pink-600 to-rose-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Favorites</p>
            <p className="text-4xl font-bold">{overview?.favorites || 0}</p>
          </div>
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Completed</p>
            <p className="text-4xl font-bold">{overview?.completed || 0}</p>
          </div>
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Episodes Watched</p>
            <p className="text-4xl font-bold">{overview?.total_episodes || 0}</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {filterLabels.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filter === key
                  ? "bg-violet-600 text-white"
                  : "bg-[#0f0a1a] text-white hover:bg-gray-700"
              }`}
            >
              {label} ({statusCounts[key]})
            </button>
          ))}
        </div>

        {filteredList.length === 0 ? (
          <div className="text-center py-12 bg-[#1a1025]/50 rounded-xl border border-[#2d1f4e]">
            <p className="text-gray-400 text-lg mb-2">No anime in this category</p>
            <Link href="/anime" className="text-violet-400 hover:text-violet-300 transition-colors">
              Discover anime to add
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredList.map((item) => (
              <div
                key={item.mal_id}
                className={`bg-[#1a1025] p-4 rounded-xl border transition-colors ${
                  item.is_favorite
                    ? "border-pink-500/40 hover:border-pink-500/70"
                    : "border-[#2d1f4e] hover:border-violet-500/50"
                }`}
              >
                <div className="flex flex-col md:flex-row gap-4">
                  <div
                    className="w-32 h-48 md:w-24 md:h-32 flex-shrink-0 bg-cover bg-center rounded-lg"
                    style={{
                      backgroundImage: `url('${item.image || "https://cdn.myanimelist.net/images/anime/1613/142655.jpg"}')`,
                    }}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-semibold text-white">
                          <Link href={`/anime/${item.mal_id}`} className="hover:text-violet-400 transition-colors">
                            {item.title}
                          </Link>
                        </h3>
                        <button
                          onClick={() => handleToggleFavorite(item.mal_id)}
                          className={`text-xl transition-all duration-300 hover:scale-110 ${
                            item.is_favorite ? "text-pink-400" : "text-gray-600 hover:text-pink-400"
                          }`}
                          title={item.is_favorite ? "Remove from favorites" : "Add to favorites"}
                        >
                          {item.is_favorite ? "❤️" : "🤍"}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-violet-600 text-white px-2 py-1 rounded text-sm">
                          {item.episodes_watched} Episodes
                        </span>
                        {item.score > 0 && (
                          <span className="text-yellow-400 font-bold">{item.score}/10</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <select
                        defaultValue={item.status}
                        onChange={(e) => handleUpdate(item, e.target.value, item.score)}
                        disabled={updating === item.mal_id}
                        className="bg-[#0f0a1a] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500 disabled:opacity-50"
                      >
                        <option value="watching">Watching</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                        <option value="dropped">Dropped</option>
                        <option value="plan_to_watch">Plan to Watch</option>
                      </select>
                      <select
                        defaultValue={String(item.score)}
                        onChange={(e) => handleUpdate(item, item.status, Number(e.target.value))}
                        disabled={updating === item.mal_id}
                        className="bg-[#0f0a1a] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500 disabled:opacity-50"
                      >
                        <option value="0">Score: --</option>
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <option key={n} value={n}>{n} - {["Awful","Bad","Average","Fine","Good","Very Good","Great","Amazing","Fantastic","Masterpiece"][n-1]}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleRemove(item.mal_id)}
                        disabled={updating === item.mal_id}
                        className="bg-red-600/80 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredList.length > 0 && (
          <div className="mt-8 border-t border-[#2d1f4e] pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Export List</h2>
              <div className="flex gap-2">
                <button className="bg-[#0f0a1a] text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                  <Link href={`/profile/${user?.username}`} className="text-white">
                    View Public Profile
                  </Link>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
