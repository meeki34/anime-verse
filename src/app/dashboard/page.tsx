"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";
import AnimeCard from "@/app/component/AnimeCard";
import SkeletonCard from "@/app/component/SkeletonCard";
import SSEIndicator from "@/app/component/SSEIndicator";

interface DashboardUser {
  username: string;
  email: string;
  role: "user" | "admin";
}

interface ListOverview {
  total: number;
  watching: number;
  completed: number;
  plan_to_watch: number;
  total_episodes: number;
}

interface RecItem {
  mal_id: number;
  title: string;
  image: string;
  score: number;
  recs: number;
}

interface ListItemData {
  mal_id: number;
  title: string;
  image: string | null;
  status: string;
}

interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
}

interface SimilarUser {
  userId: string;
  username: string;
  overlap: number;
}

interface ForumThread {
  id: number;
  title: string;
  author: string;
  category: string;
  replies: number;
  hoursAgo: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [overview, setOverview] = useState<ListOverview | null>(null);
  const [recommendations, setRecommendations] = useState<RecItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<RecItem[]>([]);
  const [similarUsers, setSimilarUsers] = useState<SimilarUser[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsConnected, setNewsConnected] = useState(false);
  const [forumThreads, setForumThreads] = useState<ForumThread[]>([]);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((res) => {
        if (!res.ok) { router.push("/auth/login"); return null; }
        return res.json();
      })
      .then((data) => {
        if (!data?.authenticated) { router.push("/auth/login"); return null; }
        setUser(data.user);
        return Promise.all([
          fetch("/api/user/list").then((r) => r.json()),
          fetch("/api/anime/recommendations").then((r) => r.json()),
          fetch("/api/users/similar").then((r) => r.json()),
        ]);
      })
      .then((results) => {
        if (!results) return;
        const [listData, recData, similarData] = results as [
          { list?: ListItemData[]; overview?: ListOverview },
          { data?: RecItem[] },
          { data?: SimilarUser[] }
        ];
        if (listData?.overview) setOverview(listData.overview);
        if (listData?.list) {
          const watching = listData.list
            .filter((i: ListItemData) => i.status === "watching" || i.status === "plan_to_watch")
            .slice(0, 4)
            .map((i: ListItemData) => ({ mal_id: i.mal_id, title: i.title, image: i.image || "", score: 0, recs: 0 }));
          setContinueWatching(watching);
        }
        if (recData?.data) setRecommendations(recData.data.slice(0, 6));
        if (similarData?.data) setSimilarUsers(similarData.data);
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setIsLoading(false));

    fetch("/api/news")
      .then((r) => r.json())
      .then((d) => setNews(d.data?.news?.slice(0, 5) || []))
      .catch(() => {});

    const es = new EventSource("/api/news/stream");
    es.onopen = () => setNewsConnected(true);
    es.onmessage = (event) => {
      try {
        const d = JSON.parse(event.data);
        if (d.data) setNews(d.data.slice(0, 5));
      } catch {}
    };
    es.onerror = () => { setNewsConnected(false); es.close(); };

    fetch("/api/community/discussions")
      .then((r) => r.json())
      .then((d) => setForumThreads(d.data?.slice(0, 5) || []))
      .catch(() => {});

    return () => es.close();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="h-24 skeleton w-full mb-8 rounded-2xl" />
          <SkeletonCard count={6} />
        </main>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-900 rounded-2xl p-8 mb-8 shadow-2xl shadow-violet-900/20 border border-[#2d1f4e]">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 border-2 border-violet-500 flex items-center justify-center text-3xl font-black text-white">
                {user.username[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white">
                  Welcome back, <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">{user.username}</span>
                </h1>
                <p className="text-gray-400 text-sm mt-1">{user.email}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/my-list" className="bg-white/10 text-white px-4 py-2 rounded-lg text-sm hover:bg-white/20 transition-colors border border-white/10">My List</Link>
              <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/auth/login"); }} className="bg-red-600/80 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors">Sign Out</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-[#6b7280] text-xs font-mono">TOTAL</p>
              <p className="text-3xl font-black text-white">{overview?.total || 0}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-[#6b7280] text-xs font-mono">WATCHING</p>
              <p className="text-3xl font-black text-green-400">{overview?.watching || 0}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-[#6b7280] text-xs font-mono">COMPLETED</p>
              <p className="text-3xl font-black text-blue-400">{overview?.completed || 0}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-[#6b7280] text-xs font-mono">EPISODES</p>
              <p className="text-3xl font-black text-amber-400">{overview?.total_episodes || 0}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {recommendations.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black tracking-tight text-white">Recommended for You</h2>
                  <Link href="/anime" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">Discover More</Link>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {recommendations.map((rec) => (
                    <div key={rec.mal_id} className="flex-shrink-0 w-36">
                      <AnimeCard
                        mal_id={rec.mal_id}
                        title={rec.title}
                        image={rec.image}
                        score={rec.score}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {continueWatching.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black tracking-tight text-white">Continue Watching</h2>
                  <Link href="/my-list" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">View All</Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {continueWatching.map((item) => (
                    <AnimeCard
                      key={item.mal_id}
                      mal_id={item.mal_id}
                      title={item.title}
                      image={item.image}
                    />
                  ))}
                </div>
              </section>
            )}

            {forumThreads.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black tracking-tight text-white">Recent Discussions</h2>
                  <Link href="/community" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">View All</Link>
                </div>
                <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] divide-y divide-[#2d1f4e]">
                  {forumThreads.map((t) => (
                    <Link key={t.id} href="/community" className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold truncate text-sm">{t.title}</p>
                        <p className="text-[#6b7280] text-xs font-mono mt-1">
                          {t.author} · {t.category} · {t.hoursAgo}h ago
                        </p>
                      </div>
                      <span className="text-xs text-[#6b7280] font-mono ml-4">{t.replies} replies</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {similarUsers.length > 0 && (
              <section>
                <h2 className="text-xl font-black tracking-tight text-white mb-4">Fans with Similar Taste</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {similarUsers.map((su) => (
                    <Link key={su.userId} href={`/profile/${su.username}`} className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-4 hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-purple-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {su.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">{su.username}</p>
                        <p className="text-violet-400 text-xs font-mono">{su.overlap} in common</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-black tracking-tight text-white">Live News</h2>
                <SSEIndicator connected={newsConnected} />
              </div>
              <div className="space-y-4">
                {news.length === 0 ? (
                  <div className="h-20 skeleton" />
                ) : (
                  news.map((item) => (
                    <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="block hover:bg-white/5 rounded-lg p-2 -mx-2 transition-colors">
                      <p className="text-sm text-white font-semibold line-clamp-2">{item.title}</p>
                      <p className="text-xs text-[#6b7280] font-mono mt-1">{item.source}</p>
                    </a>
                  ))
                )}
              </div>
            </div>

            {user.role === "admin" && (
              <Link href="/admin" className="block bg-[#1a1025] rounded-xl border border-amber-500/30 p-5 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg flex items-center justify-center text-lg">⚡</div>
                  <div>
                    <p className="text-white font-bold">Admin Dashboard</p>
                    <p className="text-[#6b7280] text-xs font-mono">Manage platform</p>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
