"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";

interface Discussion {
  id: number;
  title: string;
  content: string;
  author: string;
  avatar: string;
  category: string;
  replies: number;
  views: number;
  votes: number;
  hoursAgo: number;
  isPinned?: boolean;
}

interface Category {
  name: string;
  icon: string;
  color: string;
}

const categories: Category[] = [
  { name: "Recent Discussions", icon: "💬", color: "bg-violet-600" },
  { name: "Popular Topics", icon: "🔥", color: "bg-orange-600" },
  { name: "Spoiler-free", icon: "🚫", color: "bg-green-600" },
  { name: "Theories", icon: "🔮", color: "bg-purple-600" },
  { name: "Recommendations", icon: "⭐", color: "bg-yellow-600" },
  { name: "Episode Discussions", icon: "📺", color: "bg-blue-600" },
  { name: "Character Analysis", icon: "🎭", color: "bg-pink-600" },
  { name: "News & Announcements", icon: "📰", color: "bg-red-600" },
];

export default function CommunityPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; email: string; role: "user" | "admin" } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Recent Discussions");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("Recommendations");
  const [discussions, setDiscussions] = useState<Discussion[]>([]);

  function fetchDiscussions() {
    fetch('/api/community/discussions')
      .then(res => res.json())
      .then(data => {
        if (data.discussions) {
          setDiscussions(data.discussions);
        }
      })
      .catch(err => console.error('Failed to fetch discussions:', err));
  }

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
        } else {
          router.push('/auth/login');
          return null;
        }
      })
      .catch(() => {
        router.push('/auth/login');
        return null;
      })
      .finally(() => {
        setIsLoading(false);
      });

    fetchDiscussions();
    
    // Real-time polling every 5 seconds
    const intervalId = setInterval(fetchDiscussions, 5000);
    return () => clearInterval(intervalId);
  }, [router]);

  const handleVote = async (id: number, direction: 'up' | 'down') => {
    // Optimistic UI update
    setDiscussions(discussions.map(d => 
      d.id === id ? { ...d, votes: d.votes + (direction === 'up' ? 1 : -1) } : d
    ));

    try {
      await fetch('/api/community/discussions/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discussionId: id, direction }),
      });
    } catch (error) {
      console.error('Failed to vote:', error);
      // Revert on error
      fetchDiscussions();
    }
  };

  const filteredDiscussions = discussions.filter((d: Discussion) => {
    const matchesCategory = selectedCategory === "Recent Discussions" || d.category === selectedCategory;
    const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/community/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          category: newCategory,
        }),
      });

      if (res.ok) {
        fetchDiscussions();
        setNewTitle("");
        setNewContent("");
        setShowNewForm(false);
      }
    } catch (error) {
      console.error('Failed to create discussion:', error);
    }
  };

  const handlePinDiscussion = async (id: number) => {
    const discussion = discussions.find(d => d.id === id);
    try {
      const res = await fetch('/api/community/discussions/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discussionId: id, isPinned: !discussion?.isPinned }),
      });

      if (res.ok) {
        setDiscussions(discussions.map(d =>
          d.id === id ? { ...d, isPinned: !d.isPinned } : d
        ));
      }
    } catch (error) {
      console.error('Failed to pin discussion:', error);
    }
  };

  const handleDeleteDiscussion = async (id: number) => {
    if (confirm("Are you sure you want to delete this discussion?")) {
      try {
        const res = await fetch('/api/community/discussions/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ discussionId: id }),
        });

        if (res.ok) {
          setDiscussions(discussions.filter(d => d.id !== id));
        }
      } catch (error) {
        console.error('Failed to delete discussion:', error);
      }
    }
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

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="relative mb-8 rounded-2xl overflow-hidden bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-900 p-8 shadow-2xl shadow-violet-900/20">
          <div className="flex justify-between items-center">
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2 text-white">Anime Community</h1>
              <p className="text-gray-300">Join discussions, share thoughts, and connect with fellow anime fans</p>
            </div>
            {user && (
              <div className="flex items-center gap-4 bg-[#0f0a1a]/30 backdrop-blur-sm rounded-xl px-6 py-4">
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <p className="text-white font-semibold text-lg">{user.username}</p>
                    {user.role === "admin" && (
                      <span className="bg-amber-500 text-black text-xs font-bold px-2 py-1 rounded-full">ADMIN</span>
                    )}
                  </div>
                  <p className="text-[#6b7280] text-sm">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-1">
            <div className="bg-[#1a1025]/80 backdrop-blur-sm rounded-xl p-6 border border-[#2d1f4e] sticky top-8 shadow-lg">
              <div className="mb-6">
                <label className="text-[#6b7280] text-sm mb-2 block">Search discussions</label>
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0f0a1a]/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all"
                />
              </div>

              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="text-violet-400">📂</span> Categories
              </h2>
              <div className="space-y-2">
                {categories.map((cat: Category) => (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                      selectedCategory === cat.name
                        ? `${cat.color} text-white`
                        : "text-gray-300 hover:bg-[#0f0a1a]/50 hover:text-white"
                    }`}
                  >
                    <span className="text-lg">{cat.icon}</span>
                    <span className="text-sm font-medium">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">
                {selectedCategory}
                <span className="text-[#6b7280] text-base ml-2 font-normal">({filteredDiscussions.length})</span>
              </h2>
              <button
                onClick={() => setShowNewForm(!showNewForm)}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/20 font-medium"
              >
                {showNewForm ? "✕ Cancel" : "+ Start New Topic"}
              </button>
            </div>

            {showNewForm && (
              <div className="bg-[#1a1025]/80 backdrop-blur-sm p-6 rounded-xl border border-violet-500/30 mb-6 shadow-lg shadow-violet-900/10">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="text-violet-400">✨</span> Create New Discussion
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-[#6b7280] text-sm mb-2 block">Discussion title</label>
                    <input
                      type="text"
                      placeholder="Enter a catchy title..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-[#0f0a1a]/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[#6b7280] text-sm mb-2 block">Your thoughts</label>
                    <textarea
                      placeholder="Share your thoughts with the community..."
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      className="w-full bg-[#0f0a1a]/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all h-32 resize-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[#6b7280] text-sm mb-2 block">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-[#0f0a1a]/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all"
                    >
                      {categories.map((cat: Category) => (
                        <option key={cat.name} value={cat.name}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/20 font-medium"
                  >
                    🚀 Post Discussion
                  </button>
                </form>
              </div>
            )}

            <div className="space-y-4">
              {filteredDiscussions.map((discussion: Discussion) => (
                <div
                  key={discussion.id}
                  className="bg-[#1a1025]/80 backdrop-blur-sm p-6 rounded-xl border border-[#2d1f4e] hover:border-violet-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-violet-900/10"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {discussion.isPinned && (
                          <span className="text-xs text-amber-400 bg-amber-900/40 border border-amber-500/30 px-2 py-1 rounded-full">
                            📌 Pinned
                          </span>
                        )}
                        <span
                          className={`text-xs px-3 py-1 rounded-full border border-white/10 ${
                            categories.find((c) => c.name === discussion.category)?.color ||
                            "bg-gray-600"
                          } text-white`}
                        >
                          {categories.find((c) => c.name === discussion.category)?.icon}{" "}
                          {discussion.category}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2 hover:text-violet-400 transition-colors cursor-pointer">
                        {discussion.title}
                      </h3>
                      <p className="text-[#6b7280] text-sm mb-4 line-clamp-2">
                        {discussion.content}
                      </p>
                      <div className="flex gap-6 text-sm text-gray-300">
                        <span className="flex items-center gap-2 hover:text-violet-400 transition-colors cursor-pointer">
                          <span className="text-lg">💬</span> {discussion.replies} replies
                        </span>
                        <span className="flex items-center gap-2 hover:text-amber-400 transition-colors cursor-pointer">
                          <span className="text-lg">👁️</span> {discussion.views.toLocaleString()} views
                        </span>
                        <div className="flex items-center gap-1 bg-gray-800/50 rounded-lg px-2 py-1">
                          <button 
                            onClick={() => handleVote(discussion.id, 'up')}
                            className="hover:bg-gray-700 p-1 rounded transition-colors text-green-400 hover:text-green-300"
                            title="Upvote"
                          >
                            ⬆️
                          </button>
                          <span className="font-medium min-w-[1.5rem] text-center text-white">
                            {discussion.votes.toLocaleString()}
                          </span>
                          <button 
                            onClick={() => handleVote(discussion.id, 'down')}
                            className="hover:bg-gray-700 p-1 rounded transition-colors text-red-400 hover:text-red-300"
                            title="Downvote"
                          >
                            ⬇️
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3 ml-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-purple-600 rounded-full flex items-center justify-center text-xl">
                          {discussion.avatar}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-violet-400 font-medium">{discussion.author}</p>
                          <span className="text-xs text-gray-500">{discussion.hoursAgo}h ago</span>
                        </div>
                      </div>
                      {user?.role === "admin" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handlePinDiscussion(discussion.id)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 border border-amber-500/30 transition-colors"
                            title={discussion.isPinned ? "Unpin" : "Pin"}
                          >
                            {discussion.isPinned ? "📌 Unpin" : "📌 Pin"}
                          </button>
                          <button
                            onClick={() => handleDeleteDiscussion(discussion.id)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30 transition-colors"
                            title="Delete"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredDiscussions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-[#6b7280] text-lg">No discussions found</p>
                <p className="text-gray-500 text-sm">Be the first to start one!</p>
              </div>
            )}

            <div className="mt-8 border-t border-[#2d1f4e] pt-6">
              <h2 className="text-2xl font-semibold text-white mb-4">Trending Topics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: "Top Anime Adaptations of 2026", icon: "🏆", count: 234 },
                  { name: "Character Design Trends", icon: "🎨", count: 189 },
                  { name: "Best Ending Themes", icon: "🎵", count: 156 },
                ].map((topic) => (
                  <div
                    key={topic.name}
                    className="bg-[#1a1025] p-4 rounded-xl border border-[#2d1f4e] hover:border-violet-500/50 transition-colors cursor-pointer"
                  >
                    <span className="text-xs text-amber-400 bg-amber-900/30 px-2 py-1 rounded mb-2 inline-block">
                      {topic.icon} Trending
                    </span>
                    <h3 className="text-white font-semibold mb-2">{topic.name}</h3>
                    <p className="text-[#6b7280] text-sm">{topic.count} discussions</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
