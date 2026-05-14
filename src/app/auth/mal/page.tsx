"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MalLoginPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; malId?: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [malUsername, setMalUsername] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((data) => {
        if (data?.authenticated) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!malUsername.trim()) return;
    
    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/auth/mal/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: malUsername.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to connect MyAnimeList account");
        return;
      }

      router.push("/home");
    } catch {
      setError("Connection error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0a1a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent mb-2">
            AnimeVerse
          </h1>
          {user?.malId ? (
            <p className="text-green-400 text-sm">MAL account connected</p>
          ) : (
            <p className="text-[#6b7280] text-sm">Connect your MyAnimeList</p>
          )}
        </div>

        {user?.malId ? (
          <div className="text-center space-y-4">
            <div className="bg-green-600/20 border border-green-600/50 rounded-xl p-6">
              <p className="text-white font-semibold">MAL Connected</p>
              <p className="text-[#6b7280] text-xs font-mono mt-1">ID: {user.malId}</p>
            </div>
            <Link href="/home" className="block w-full bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-lg font-bold transition-colors text-center">
              Go to Home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-600/20 border border-red-600/50 rounded-lg px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm text-gray-300 mb-2">MyAnimeList Username</label>
              <input
                type="text"
                value={malUsername}
                onChange={(e) => setMalUsername(e.target.value)}
                required
                className="w-full bg-[#0f0a1a] border border-[#2d1f4e] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                placeholder="e.g. Kinmotsu"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !malUsername.trim()}
              className="w-full flex items-center justify-center gap-3 bg-orange-600 hover:bg-orange-700 text-white py-3.5 rounded-lg font-bold transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Connecting..." : "Connect Account"}
            </button>

            <p className="text-[#6b7280] text-xs text-center leading-relaxed">
              Enter your public MyAnimeList username to sync your anime list. No password required.
            </p>

            <div className="pt-4 border-t border-[#2d1f4e] text-center">
              <Link href="/auth/login" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">
                Back to standard login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
