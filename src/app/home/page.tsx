"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";
import AnimeCard from "@/app/component/AnimeCard";
import SkeletonCard from "@/app/component/SkeletonCard";

interface AnimeItem {
  id: number;
  title: string;
  image: string;
  score: number;
  type: string;
  episodes: number;
  synopsis: string;
  genres: string[];
}

interface ListItem {
  mal_id: number;
  title: string;
  image: string | null;
  status: string;
}

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [trending, setTrending] = useState<AnimeItem[]>([]);
  const [newReleases, setNewReleases] = useState<AnimeItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<ListItem[]>([]);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((data) => {
        if (!data?.authenticated) {
          router.push("/auth/login");
          return;
        }
        setUser(data.user);
        return Promise.all([
          fetch("/api/anime?page=1").then((r) => r.json()),
          fetch("/api/anime?page=1&status=airing&limit=12").then((r) => r.json()),
          fetch("/api/user/list").then((r) => r.json()),
        ]);
      })
      .then((results) => {
        if (!results) return;
        const [trendingData, newData, listData] = results as [
          { data?: AnimeItem[] },
          { data?: AnimeItem[] },
          { list?: ListItem[] }
        ];
        if (trendingData?.data) setTrending(trendingData.data.slice(0, 12));
        if (newData?.data) setNewReleases(newData.data.slice(0, 6));
        if (listData?.list) {
          setContinueWatching(
            listData.list.filter((i) => i.status === "watching").slice(0, 4)
          );
        }
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="h-48 skeleton w-full mb-8 rounded-2xl" />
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
        <div className="bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-900 rounded-2xl p-8 mb-10 border border-[#2d1f4e] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
          <div className="relative">
            <h1 className="text-4xl font-black tracking-tight text-white mb-2">
              Welcome back, <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">{user.username}</span>
            </h1>
            <p className="text-gray-400 mb-6 max-w-xl">
              Discover the latest anime episodes and start watching. New shows added daily.
            </p>
            <div className="flex gap-3">
              <Link href="/anime" className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors">
                Browse All
              </Link>
              <Link href="/my-list" className="bg-white/10 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-white/20 transition-colors border border-white/10">
                My List
              </Link>
            </div>
          </div>
        </div>

        {continueWatching.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-black tracking-tight text-white">Continue Watching</h2>
              <Link href="/my-list" className="text-sm text-violet-400 hover:text-violet-300">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {continueWatching.map((item) => (
                <AnimeCard
                  key={item.mal_id}
                  mal_id={item.mal_id}
                  title={item.title}
                  image={item.image || ""}
                />
              ))}
            </div>
          </section>
        )}

        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-black tracking-tight text-white">Trending Now</h2>
            <Link href="/anime" className="text-sm text-violet-400 hover:text-violet-300">View All</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {trending.slice(0, 6).map((item) => (
              <AnimeCard
                key={item.id}
                mal_id={item.id}
                title={item.title}
                image={item.image}
                score={item.score}
                type={item.type}
                episodes={item.episodes}
                genres={item.genres}
              />
            ))}
          </div>
        </section>

        {newReleases.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-black tracking-tight text-white">Currently Airing</h2>
              <Link href="/anime?status=airing" className="text-sm text-violet-400 hover:text-violet-300">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {newReleases.map((item) => (
                <AnimeCard
                  key={item.id}
                  mal_id={item.id}
                  title={item.title}
                  image={item.image}
                  score={item.score}
                  type={item.type}
                  episodes={item.episodes}
                />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-black tracking-tight text-white">Where to Watch Free Anime</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                name: "YouTube",
                desc: "Official anime channels upload full episodes for free",
                url: "https://www.youtube.com/@MuseAsia",
                icon: "▶️",
              },
              {
                name: "Crunchyroll",
                desc: "Free ad-supported episodes available",
                url: "https://www.crunchyroll.com/",
                icon: "🍊",
              },
              {
                name: "MyAnimeList",
                desc: "Find where every anime streams in your region",
                url: "https://myanimelist.net/anime/season",
                icon: "🔗",
              },
            ].map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5 hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all"
              >
                <div className="text-2xl mb-3">{s.icon}</div>
                <h3 className="text-white font-bold mb-1">{s.name}</h3>
                <p className="text-[#6b7280] text-sm">{s.desc}</p>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
