"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/app/component/Header";

interface UserEntry {
  id: string;
  username: string;
  animeCount: number;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  function fetchUsers(query: string) {
    const url = query
      ? `/api/users?q=${encodeURIComponent(query)}`
      : "/api/users";
    fetch(url)
      .then((res) => res.json())
      .then((data) => setUsers(data.users || []))
      .catch((err) => console.error("Failed to fetch users:", err))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    fetchUsers("");
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    fetchUsers(search);
  };

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Anime Community</h1>
          <p className="text-[#6b7280]">
            Discover other anime fans and browse their collections
          </p>
        </div>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="flex-1 bg-[#1a1025] border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              className="bg-violet-600 text-white px-6 py-3 rounded-lg hover:bg-violet-700 transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 bg-[#1a1025]/50 rounded-xl border border-[#2d1f4e]">
            <p className="text-[#6b7280] text-lg">No users found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((user) => (
              <Link
                key={user.id}
                href={`/profile/${user.username}`}
                className="bg-[#1a1025] p-5 rounded-xl border border-[#2d1f4e] hover:border-violet-500/50 transition-all duration-300 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {user.username[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold group-hover:text-violet-400 transition-colors">
                      {user.username}
                    </h3>
                    <p className="text-[#6b7280] text-sm">
                      {user.animeCount} anime tracked
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
