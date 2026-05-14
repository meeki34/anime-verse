"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "./component/Header";

interface Anime {
  mal_id: number;
  images: { jpg: { image_url: string; large_image_url: string } };
  title: string;
  title_japanese: string;
  episodes: number;
  score: number;
  type: string;
  synopsis: string;
  url: string;
}

export default function Home() {
  const [trending, setTrending] = useState<Anime[]>([]);
  const [airing, setAiring] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [trendingRes, airingRes] = await Promise.all([
          fetch("https://api.jikan.moe/v4/top/anime?limit=12"),
          fetch("https://api.jikan.moe/v4/anime/now?limit=6")
        ]);
        const [trendingData, airingData] = await Promise.all([trendingRes.json(), airingRes.json()]);
        setTrending(trendingData.data || []);
        setAiring(airingData.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <section className="relative rounded-2xl overflow-hidden mb-12" style={{ height: "400px" }}>
          {airing[0] ? (
            <img 
              src={airing[0].images.jpg.large_image_url} 
              alt="Featured"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-violet-800 via-purple-900 to-indigo-900 flex items-center justify-center">
              <div className="text-6xl">🎌</div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-violet-900/90 to-violet-600/60 flex items-center justify-center">
            <div className="text-center z-10">
              <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
                Welcome to AnimeVerse
              </h1>
              <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto">
                Discuss shows, share news, rate anime, and connect with thousands of anime fans worldwide.
              </p>
              <Link href="/anime" className="bg-white text-violet-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors transform hover:scale-105 inline-block">
                Get Started
              </Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 hover:border-violet-500/50 transition-colors">
            <div className="text-4xl mb-4">🎭</div>
            <h3 className="text-xl font-bold mb-2 text-white">Discover Anime</h3>
            <p className="text-gray-400">
              Browse thousands of anime shows with detailed information, ratings, and reviews from the community.
            </p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 hover:border-violet-500/50 transition-colors">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-bold mb-2 text-white">Join Discussions</h3>
            <p className="text-gray-400">
              Participate in vibrant discussions about your favorite shows, seasons, characters, and theories.
            </p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 hover:border-violet-500/50 transition-colors">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-2 text-white">Rate & Track</h3>
            <p className="text-gray-400">
              Rate anime on a 1-10 scale, write reviews, and sync your watching progress with MyAnimeList.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
            <span className="text-violet-500">▶</span> Trending Anime
          </h2>
          {loading ? (
            <div className="text-center text-gray-400 py-12">Loading...</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {trending.map((anime) => (
                <Link key={anime.mal_id} href={`/anime/${anime.mal_id}`} className="group cursor-pointer">
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 bg-gray-800">
                    <img 
                      src={anime.images.jpg.image_url} 
                      alt={anime.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs text-violet-400 bg-violet-600 px-2 py-1 rounded">{anime.score}</span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-white group-hover:text-violet-400 transition-colors line-clamp-1">
                    {anime.title}
                  </h3>
                  <p className="text-sm text-gray-400">{anime.episodes || "?"} Episodes</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
            <span className="text-violet-500">📰</span> Currently Airing
          </h2>
          {loading ? (
            <div className="text-center text-gray-400 py-12">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {airing.map((anime) => (
                <Link key={anime.mal_id} href={`/anime/${anime.mal_id}`} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-violet-500/50 transition-colors">
                  <img 
                    src={anime.images.jpg.image_url} 
                    alt={anime.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="p-6">
                    <span className="text-xs text-violet-400 mb-2 block">Airing Now</span>
                    <h3 className="text-lg font-bold text-white mb-2 hover:text-violet-400 transition-colors">
                      {anime.title}
                    </h3>
                    <p className="text-gray-400 text-sm line-clamp-2">
                      {anime.synopsis || "Currently airing anime series."}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="bg-gradient-to-r from-violet-900/20 to-purple-900/20 rounded-2xl p-12 text-center border border-violet-500/30">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Join the AnimeVerse Community Today
          </h2>
          <p className="text-xl text-gray-300 mb-6 max-w-2xl mx-auto">
            Connect with thousands of anime fans, share your thoughts, and never miss an update.
          </p>
          <Link href="/auth/signup" className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3 rounded-full font-bold transition-colors inline-block">
            Create Free Account
          </Link>
        </section>
      </main>
    </div>
  );
}