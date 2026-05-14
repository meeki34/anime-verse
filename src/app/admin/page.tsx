"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";

interface AdminUser {
  username: string;
  email: string;
  role: "user" | "admin";
}

interface AdminStats {
  totalUsers: number;
  totalDiscussions: number;
  totalAnime: number;
}

const adminModules = [
  { name: "Manage Discussions", icon: "💬", href: "/community", description: "Pin, unpin, and delete discussions" },
  { name: "User Management", icon: "👥", href: "/admin/users", description: "View, promote, demote, and delete users" },
  { name: "Analytics", icon: "📊", href: "/admin/analytics", description: "Platform statistics and health metrics" },
  { name: "Content Moderation", icon: "🛡️", href: "/admin/moderation", description: "Moderate discussions, pin and delete" },
];

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => {
        if (!res.ok) return null;
        return res.json();
      })
      .then(data => {
        if (data && data.authenticated) {
          if (data.user.role !== "admin") {
            router.push('/dashboard');
            return;
          }
          setUser(data.user);
          return fetch('/api/admin');
        } else {
          router.push('/auth/login');
          return null;
        }
      })
      .then(res => {
        if (res) return res.json();
        return null;
      })
      .then(data => {
        if (data && data.stats) {
          setStats(data.stats);
        }
      })
      .catch(() => {
        router.push('/auth/login');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0a1a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-[#6b7280]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-amber-900 via-orange-900 to-amber-900 rounded-2xl p-8 mb-8 shadow-2xl shadow-amber-900/20 border border-amber-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-orange-700 border-4 border-amber-500 flex items-center justify-center text-4xl">⚡</div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                  <span className="bg-amber-500 text-black text-xs font-bold px-3 py-1 rounded-full">ADMIN</span>
                </div>
                <p className="text-gray-300">{user.email}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/dashboard" className="bg-white/10 backdrop-blur-sm text-white px-5 py-2.5 rounded-xl hover:bg-white/20 transition-all border border-white/10">User Dashboard</Link>
              <button onClick={handleLogout} className="bg-red-600/80 text-white px-5 py-2.5 rounded-xl hover:bg-red-700 transition-all">Sign Out</button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Total Users</p>
            <p className="text-3xl font-bold">{stats?.totalUsers ?? "--"}</p>
          </div>
          <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Total Discussions</p>
            <p className="text-3xl font-bold">{stats?.totalDiscussions ?? "--"}</p>
          </div>
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-5 text-white shadow-lg">
            <p className="text-sm opacity-80 mb-1">Anime Tracked</p>
            <p className="text-3xl font-bold">{stats?.totalAnime ?? "--"}</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-4">Admin Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adminModules.map((mod) => (
            <Link key={mod.name} href={mod.href} className="bg-amber-900/20 backdrop-blur-sm p-6 rounded-xl border border-amber-500/30 hover:border-amber-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-900/10 group">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">{mod.icon}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">{mod.name}</h3>
                  <p className="text-[#6b7280] text-sm">{mod.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
