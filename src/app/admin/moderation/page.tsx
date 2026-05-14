"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/app/component/Header";

interface Discussion {
  id: number;
  title: string;
  content: string;
  author: string;
  category: string;
  replies: number;
  views: number;
  votes: number;
  isPinned: boolean;
  userId: string;
  hoursAgo: number;
}

export default function AdminModerationPage() {
  const router = useRouter();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  function loadDiscussions() {
    fetch("/api/admin/moderation")
      .then((res) => res.json())
      .then((data) => setDiscussions(data.discussions || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }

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
        loadDiscussions();
      })
      .catch(() => router.push("/auth/login"));
  }, [router]);

  const handlePin = async (id: number, isPinned: boolean) => {
    try {
      const res = await fetch("/api/community/discussions/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discussionId: id, isPinned: !isPinned }),
      });
      if (res.ok) {
        setDiscussions(discussions.map((d) => (d.id === id ? { ...d, isPinned: !d.isPinned } : d)));
      }
    } catch (error) {
      console.error("Failed to pin discussion:", error);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete discussion "${title}"?`)) return;
    try {
      const res = await fetch("/api/community/discussions/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discussionId: id }),
      });
      if (res.ok) {
        setDiscussions(discussions.filter((d) => d.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete discussion:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin" className="text-amber-400 hover:text-amber-300 text-sm mb-2 inline-block">
            ← Back to Admin Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-white">Content Moderation</h1>
          <p className="text-gray-400">{discussions.length} total discussions</p>
        </div>

        <div className="space-y-4">
          {discussions.map((d) => (
            <div
              key={d.id}
              className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-amber-500/30 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {d.isPinned && (
                      <span className="text-xs text-amber-400 bg-amber-900/40 border border-amber-500/30 px-2 py-0.5 rounded-full">
                        Pinned
                      </span>
                    )}
                    <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                      {d.category}
                    </span>
                    <span className="text-xs text-gray-500">{d.hoursAgo}h ago</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">{d.title}</h3>
                  <p className="text-gray-400 text-sm line-clamp-2 mb-2">{d.content}</p>
                  <div className="flex gap-4 text-sm text-gray-500">
                    <span>by {d.author}</span>
                    <span>{d.replies} replies</span>
                    <span>{d.views} views</span>
                    <span>{d.votes} votes</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handlePin(d.id, d.isPinned)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      d.isPinned
                        ? "bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 border border-amber-500/30"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-700"
                    }`}
                  >
                    {d.isPinned ? "Unpin" : "Pin"}
                  </button>
                  <button
                    onClick={() => handleDelete(d.id, d.title)}
                    className="px-3 py-1.5 rounded-lg text-sm bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {discussions.length === 0 && (
            <div className="text-center py-12 text-gray-500">No discussions to moderate</div>
          )}
        </div>
      </main>
    </div>
  );
}
