"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; email: string; role: "user" | "admin"; malId?: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [animeCount, setAnimeCount] = useState(0);

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => {
        if (!res.ok) {
          router.push('/auth/login');
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data && data.authenticated) {
          setUser(data.user);
          return fetch('/api/user/list');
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
        if (data && data.overview) {
          setAnimeCount(data.overview.total);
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

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0a1a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#6b7280]">Please log in to view your profile</p>
          <Link href="/auth/login" className="text-violet-400 hover:text-violet-300 mt-4 inline-block">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const features = [
    { name: "My Anime List", icon: "📋", href: "/my-list", description: "Track your anime collection" },
    { name: "Community", icon: "💬", href: "/community", description: "Join discussions with fans" },
    { name: "News & Updates", icon: "📰", href: "/news", description: "Latest anime news" },
    { name: "Anime Discovery", icon: "🔍", href: "/anime", description: "Find new anime to watch" },
    { name: "Dashboard", icon: "🏠", href: "/dashboard", description: "Your personal hub" },
    { name: "Settings", icon: "⚙️", href: "/dashboard/settings", description: "Account preferences" },
  ];

  const adminFeatures = [
    { name: "Manage Discussions", icon: "⚙️", href: "/community", description: "Pin, delete, moderate" },
    { name: "Admin Dashboard", icon: "⚡", href: "/admin", description: "Full admin panel" },
  ];

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-8 mb-8">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 border-4 border-violet-500 flex items-center justify-center text-5xl">👤</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold text-white">@{user.username}</h1>
              {user.role === "admin" && (
                <span className="bg-amber-500 text-black text-xs font-bold px-3 py-1 rounded-full">ADMIN</span>
              )}
            </div>
            <p className="text-[#6b7280] mb-4">{user.email}</p>
            <div className="flex gap-4">
              <Link
                href="/dashboard/settings"
                className="bg-violet-600 text-white px-6 py-2 rounded-lg hover:bg-violet-700 transition-colors"
              >
                Edit Profile
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-4">Your Access</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature) => (
                <Link key={feature.name} href={feature.href} className="bg-[#1a1025]/80 backdrop-blur-sm p-6 rounded-xl border border-[#2d1f4e] hover:border-violet-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-violet-900/10 group">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-purple-600 rounded-lg flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">{feature.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{feature.name}</h3>
                      <p className="text-[#6b7280] text-sm">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {user.role === "admin" && (
              <>
                <h2 className="text-2xl font-bold text-white mb-4 mt-8">Admin Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adminFeatures.map((feature) => (
                    <Link key={feature.name} href={feature.href} className="bg-amber-900/20 backdrop-blur-sm p-6 rounded-xl border border-amber-500/30 hover:border-amber-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-900/10 group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">{feature.icon}</div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white mb-1">{feature.name}</h3>
                          <p className="text-[#6b7280] text-sm">{feature.description}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[#1a1025]/80 backdrop-blur-sm rounded-xl p-6 border border-[#2d1f4e] mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">Account Info</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-[#6b7280] mb-1">Username</p>
                  <p className="text-white font-semibold">@{user.username}</p>
                </div>
                <div>
                  <p className="text-sm text-[#6b7280] mb-1">Email</p>
                  <p className="text-white font-semibold">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-[#6b7280] mb-1">Role</p>
                  <p className="text-white font-semibold capitalize">{user.role}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#1a1025]/80 backdrop-blur-sm rounded-xl p-6 border border-[#2d1f4e]">
              <h2 className="text-xl font-semibold text-white mb-4">Quick Stats</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[#6b7280]">Anime in List</span>
                  <span className="text-white font-semibold">{animeCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#6b7280]">Discussions</span>
                  <span className="text-white font-semibold">--</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#6b7280]">Role</span>
                  <span className="text-white font-semibold capitalize">{user.role}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
