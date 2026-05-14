"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/app/component/Header";

interface AdminStats {
  totalUsers: number;
  totalDiscussions: number;
  totalAnimeListed: number;
  totalAdmins: number;
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (!data?.authenticated || data.user.role !== "admin") {
          router.push("/dashboard");
          return;
        }
        fetch("/api/admin/analytics")
          .then((res) => res.json())
          .then((data) => setStats(data.stats))
          .catch(console.error)
          .finally(() => setIsLoading(false));
      })
      .catch(() => router.push("/auth/login"));
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: "👥", color: "from-blue-600 to-cyan-600" },
    { label: "Admins", value: stats?.totalAdmins ?? 0, icon: "⚡", color: "from-amber-600 to-orange-600" },
    { label: "Discussions", value: stats?.totalDiscussions ?? 0, icon: "💬", color: "from-violet-600 to-purple-600" },
    { label: "Anime Listed", value: stats?.totalAnimeListed ?? 0, icon: "📋", color: "from-green-600 to-emerald-600" },
  ];

  return (
    <div className="min-h-screen bg-black">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin" className="text-amber-400 hover:text-amber-300 text-sm mb-2 inline-block">
            ← Back to Admin Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-white">Platform Analytics</h1>
          <p className="text-gray-400">Overview of AnimeVerse platform statistics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card) => (
            <div
              key={card.label}
              className={`bg-gradient-to-r ${card.color} rounded-xl p-6 text-white shadow-lg`}
            >
              <div className="text-3xl mb-3">{card.icon}</div>
              <p className="text-4xl font-bold mb-1">{card.value}</p>
              <p className="text-sm opacity-80">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-semibold text-white mb-4">Platform Health</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">User-to-Admin Ratio</span>
                <span className="text-amber-400 font-semibold">
                  {stats && stats.totalAdmins > 0
                    ? (stats.totalUsers / stats.totalAdmins).toFixed(1)
                    : "—"}
                  :1
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-amber-500 h-2 rounded-full"
                  style={{
                    width: stats && stats.totalUsers > 0
                      ? `${(stats.totalAdmins / stats.totalUsers) * 100}%`
                      : "0%",
                  }}
                ></div>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">Discussions per User</span>
                <span className="text-violet-400 font-semibold">
                  {stats && stats.totalUsers > 0
                    ? (stats.totalDiscussions / stats.totalUsers).toFixed(1)
                    : "—"}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-violet-500 h-2 rounded-full"
                  style={{
                    width: stats && stats.totalUsers > 0
                      ? `${Math.min((stats.totalDiscussions / stats.totalUsers) * 20, 100)}%`
                      : "0%",
                  }}
                ></div>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">Anime per User</span>
                <span className="text-green-400 font-semibold">
                  {stats && stats.totalUsers > 0
                    ? (stats.totalAnimeListed / stats.totalUsers).toFixed(1)
                    : "—"}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: stats && stats.totalUsers > 0
                      ? `${Math.min((stats.totalAnimeListed / stats.totalUsers) * 10, 100)}%`
                      : "0%",
                  }}
                ></div>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">Engagement Rate</span>
                <span className="text-cyan-400 font-semibold">
                  {stats && stats.totalUsers > 0
                    ? `${((stats.totalDiscussions + stats.totalAnimeListed) / stats.totalUsers).toFixed(1)}%`
                    : "—"}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-cyan-500 h-2 rounded-full"
                  style={{
                    width: stats && stats.totalUsers > 0
                      ? `${Math.min((stats.totalDiscussions + stats.totalAnimeListed) / stats.totalUsers * 2, 100)}%`
                      : "0%",
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
