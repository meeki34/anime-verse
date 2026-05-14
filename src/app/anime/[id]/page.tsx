"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";
import { fireToast } from "@/app/component/Toast";
import ImageCredit from "../../component/ImageCredit";

interface SimilarEntry {
  mal_id: number;
  title: string;
  image: string;
  score: number;
  type: string;
  episodes: number;
  synopsis: string;
  sharedGenres: string[];
}

interface TrailerData {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
  images: { image_url: string | null; small_image_url: string | null; medium_image_url: string | null; large_image_url: string | null; maximum_image_url: string | null };
}

interface StreamingEntry {
  name: string;
  url: string;
}

interface ExternalEntry {
  name: string;
  url: string;
}

interface AnimeDetail {
  mal_id: number;
  url: string;
  images: { jpg: { image_url: string; large_image_url: string } };
  title: string;
  title_japanese: string;
  synopsis: string;
  type: string;
  episodes: number;
  score: number;
  rank: number;
  popularity: number;
  status: string;
  genres: Array<{ name: string }>;
  studios: Array<{ name: string }>;
  trailer: TrailerData;
  streaming: StreamingEntry[];
  external: ExternalEntry[];
}

const STATUS_OPTIONS = [
  { key: "watching", label: "Watching", color: "bg-green-600 hover:bg-green-700" },
  { key: "completed", label: "Completed", color: "bg-blue-600 hover:bg-blue-700" },
  { key: "plan_to_watch", label: "Plan to Watch", color: "bg-gray-600 hover:bg-gray-700" },
  { key: "on_hold", label: "On Hold", color: "bg-amber-600 hover:bg-amber-700" },
  { key: "dropped", label: "Dropped", color: "bg-red-600 hover:bg-red-700" },
];

export default function AnimeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState<{ username: string } | null>(null);

  const [inList, setInList] = useState(false);
  const [currentStatus, setCurrentStatus] = useState("");
  const [listScore, setListScore] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [similar, setSimilar] = useState<SimilarEntry[]>([]);
  const [showExternal, setShowExternal] = useState(false);

  const malId = parseInt(id, 10);

  useEffect(() => {
    async function fetchAnime() {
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
    fetchAnime();
  }, [id]);

  useEffect(() => {
    if (!loading && anime) {
      fetch(`/api/anime/similar?id=${malId}`)
        .then((r) => r.json())
        .then((d) => setSimilar(d.data || []))
        .catch(() => {});
    }
  }, [loading, anime, malId]);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data?.authenticated) {
          setUser(data.user);
          return fetch(`/api/user/list/check?mal_id=${malId}`);
        }
        return null;
      })
      .then((res) => {
        if (res) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.inList) {
          setInList(true);
          setCurrentStatus(data.status);
          setListScore(data.score);
          setIsFavorite(data.is_favorite);
        }
      })
      .catch(() => {});
  }, [malId]);

  const handleSetStatus = async (status: string) => {
    if (!anime || !user) {
      router.push("/auth/login");
      return;
    }

    setSaving(status);

    try {
      const res = await fetch("/api/user/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mal_id: malId,
          title: anime.title,
          image: anime.images.jpg.image_url,
          status,
          episodes_watched: currentStatus === status ? 0 : 0,
          score: listScore,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setInList(true);
      setCurrentStatus(status);
      fireToast(status === "completed" ? "Marked as completed!" : `Added as "${status.replace(/_/g, " ")}"`, "success");
    } catch {
      fireToast("Failed to save. Try again.", "error");
    } finally {
      setSaving(null);
    }
  };

  const handleSetScore = async (score: number) => {
    setListScore(score);
    if (!inList || !user || !anime) return;

    setSaving("score");
    try {
      await fetch("/api/user/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mal_id: malId,
          title: anime.title,
          image: anime.images.jpg.image_url,
          status: currentStatus || "plan_to_watch",
          episodes_watched: 0,
          score,
        }),
      });
      fireToast(`Rated ${score}/10`, "success");
    } catch {
      fireToast("Failed to save rating", "error");
    } finally {
      setSaving(null);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    try {
      const res = await fetch("/api/user/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mal_id: malId }),
      });
      if (res.ok) {
        setIsFavorite(!isFavorite);
        fireToast(isFavorite ? "Removed from favorites" : "Added to favorites", "success");
      }
    } catch {
      fireToast("Failed to update favorite", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-violet-400 text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-[#0f0a1a]">
        <Header />
        <main className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Anime not found</h1>
          <Link href="/anime" className="text-violet-400 hover:text-violet-300">
            Browse anime
          </Link>
        </main>
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    watching: "Watching",
    completed: "Completed",
    plan_to_watch: "Plan to Watch",
    on_hold: "On Hold",
    dropped: "Dropped",
  };

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <nav className="mb-6 text-sm text-gray-400">
          <Link href="/" className="hover:text-violet-400 transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/anime" className="hover:text-violet-400 transition-colors">Discover</Link>
          <span className="mx-2">/</span>
          <span className="text-violet-400">{anime.title}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="rounded-xl overflow-hidden shadow-2xl border border-[#2d1f4e]">
              <img
                src={anime.images.jpg.large_image_url}
                alt={anime.title}
                className="w-full aspect-[2/3] object-cover"
              />
              <div className="p-3 bg-[#1a1025] border-t border-[#2d1f4e]">
                <ImageCredit
                  credit="MyAnimeList via Jikan API"
                  sourceUrl="https://myanimelist.net"
                />
              </div>
            </div>

            {user && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={handleToggleFavorite}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    isFavorite
                      ? "bg-pink-600 text-white"
                      : "bg-[#1a1025] text-gray-300 border border-[#2d1f4e] hover:border-violet-500"
                  }`}
                >
                  {isFavorite ? "❤️ Favorite" : "🤍 Add to Favorites"}
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-1">{anime.title}</h1>
                {anime.title_japanese && (
                  <p className="text-gray-500 text-lg mb-2">{anime.title_japanese}</p>
                )}
              </div>
              {anime.score > 0 && (
                <div className="text-center flex-shrink-0">
                  <div className="text-3xl font-bold text-yellow-400">{anime.score}</div>
                  <div className="text-xs text-gray-500">MAL Score</div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {anime.genres?.map((genre, idx) => (
                <span key={idx} className="bg-violet-600/20 text-violet-300 px-3 py-1 rounded-lg text-sm border border-violet-500/20">
                  {genre.name}
                </span>
              ))}
              {anime.type && (
                <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-lg text-sm">{anime.type}</span>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-[#1a1025] p-4 rounded-lg border border-[#2d1f4e]">
                <p className="text-sm text-gray-400 mb-1">Score</p>
                <p className="text-2xl font-bold text-violet-400">{anime.score || "N/A"}</p>
              </div>
              <div className="bg-[#1a1025] p-4 rounded-lg border border-[#2d1f4e]">
                <p className="text-sm text-gray-400 mb-1">Episodes</p>
                <p className="text-2xl font-bold text-white">{anime.episodes || "?"}</p>
              </div>
              <div className="bg-[#1a1025] p-4 rounded-lg border border-[#2d1f4e]">
                <p className="text-sm text-gray-400 mb-1">Status</p>
                <p className="text-xl font-bold text-green-400">{anime.status}</p>
              </div>
              <div className="bg-[#1a1025] p-4 rounded-lg border border-[#2d1f4e]">
                <p className="text-sm text-gray-400 mb-1">Rank</p>
                <p className="text-2xl font-bold text-white">#{anime.rank || "?"}</p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-3">Synopsis</h2>
              <p className="text-gray-300 leading-relaxed">
                {anime.synopsis || "No synopsis available."}
              </p>
            </div>

            {anime.trailer?.embed_url && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-3">Trailer</h2>
                <div className="relative aspect-video bg-[#1a1025] rounded-xl overflow-hidden border border-[#2d1f4e]">
                  <iframe
                    src={anime.trailer.embed_url.replace("autoplay=1", "autoplay=0")}
                    title={`${anime.title} trailer`}
                    className="w-full h-full"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-3">Where to Watch</h2>
              <div className="space-y-3">
                {anime.streaming && anime.streaming.length > 0 ? (
                  anime.streaming.slice(0, 4).map((s) => (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-[#1a1025] border border-[#2d1f4e] hover:border-violet-500 rounded-xl px-5 py-3 transition-all group"
                    >
                      <div className="w-8 h-8 bg-violet-600/20 rounded-lg flex items-center justify-center text-sm text-violet-400 font-bold flex-shrink-0">
                        {s.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm group-hover:text-violet-400 transition-colors truncate">
                          Watch on {s.name}
                        </p>
                      </div>
                      <svg className="w-4 h-4 text-[#6b7280] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  ))
                ) : (
                  <p className="text-[#6b7280] text-sm">No streaming info available</p>
                )}
                <a
                  href={anime.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-[#1a1025] border border-[#2d1f4e] hover:border-violet-500 rounded-xl px-5 py-3 transition-all group text-sm"
                >
                  <svg className="w-5 h-5 text-violet-400 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" />
                  </svg>
                  <span className="text-white group-hover:text-violet-400 transition-colors">View on MyAnimeList</span>
                  <svg className="w-4 h-4 text-[#6b7280] ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
                {anime.external && anime.external.length > 0 && (
                  <>
                    <button
                      onClick={() => setShowExternal(!showExternal)}
                      className="text-sm text-violet-400 hover:text-violet-300 transition-colors mt-2"
                    >
                      {showExternal ? "Hide" : "+"} {anime.external.length} more links
                    </button>
                    {showExternal && (
                      <div className="space-y-2 mt-2 pl-4 border-l border-[#2d1f4e]">
                        {anime.external.slice(0, 5).map((e) => (
                          <a
                            key={e.name}
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-gray-300 hover:text-violet-400 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5 text-[#6b7280] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            {e.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {!user ? (
              <div className="mb-8 bg-gray-900 rounded-xl p-6 border border-gray-800 text-center">
                <p className="text-gray-400 mb-4">Sign in to add this anime to your list</p>
                <Link
                  href="/auth/login"
                  className="bg-violet-600 text-white px-6 py-2 rounded-lg hover:bg-violet-700 transition-colors inline-block"
                >
                  Sign In
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-white mb-3">
                    {inList ? "Update Status" : "Add to List"}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map(({ key, label, color }) => (
                      <button
                        key={key}
                        onClick={() => handleSetStatus(key)}
                        disabled={saving !== null}
                        className={`px-5 py-2.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 ${
                          currentStatus === key
                            ? `${color} ring-2 ring-white/30`
                            : "bg-[#0f0a1a] text-gray-300 border border-[#2d1f4e] hover:border-violet-500"
                        }`}
                      >
                        {saving === key ? "Saving..." : label}
                      </button>
                    ))}
                  </div>
                  {inList && currentStatus && (
                    <p className="text-gray-500 text-sm mt-2">
                      Currently: <span className="text-violet-400">{statusLabels[currentStatus]}</span>
                    </p>
                  )}
                </div>

                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-white mb-3">Your Rating</h2>
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => handleSetScore(rating)}
                        disabled={saving !== null}
                        className={`w-10 h-10 rounded-full font-bold transition-all duration-200 disabled:opacity-50 ${
                          listScore === rating
                            ? "bg-yellow-500 text-black scale-110"
                            : "bg-gray-800 text-white hover:bg-gray-700"
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                    {listScore > 0 && (
                      <button
                        onClick={() => handleSetScore(0)}
                        className="px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-white transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {similar.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-white mb-6">Similar Anime</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {similar.map((s) => (
                <Link
                  key={s.mal_id}
                  href={`/anime/${s.mal_id}`}
                  className="group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 flex gap-1">
                      {s.score > 0 && (
                        <span className="bg-yellow-500/90 text-black text-xs font-bold px-2 py-1 rounded">
                          {s.score}
                        </span>
                      )}
                      {s.type && (
                        <span className="bg-violet-600/90 text-white text-xs px-2 py-1 rounded">
                          {s.type}
                        </span>
                      )}
                    </div>
                    {s.sharedGenres && s.sharedGenres.length > 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                        <p className="text-[10px] text-violet-300">
                          {s.sharedGenres.slice(0, 2).join(" · ")}
                        </p>
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-violet-400 transition-colors line-clamp-1 mt-2">
                    {s.title}
                  </h3>
                  <p className="text-xs text-gray-400">{s.episodes || "?"} ep</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
