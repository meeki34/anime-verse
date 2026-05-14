"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; email: string; role: string; malId?: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [username, setUsername] = useState("");
  const [malId, setMalId] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
          setUsername(data.user.username);
          setMalId(data.user.malId || "");
        } else {
          router.push('/auth/login');
        }
      })
      .catch(() => {
        router.push('/auth/login');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch('/api/user/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, malId }),
      });

      if (res.ok) {
        setMessageType("success");
        setMessage("Profile updated successfully");
      } else {
        const data = await res.json();
        setMessageType("error");
        setMessage(data.error || "Failed to update profile");
      }
    } catch {
      setMessageType("error");
      setMessage("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match");
      setSaving(false);
      return;
    }

    if (newPassword.length < 6) {
      setMessageType("error");
      setMessage("Password must be at least 6 characters");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (res.ok) {
        setMessageType("success");
        setMessage("Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const data = await res.json();
        setMessageType("error");
        setMessage(data.error || "Failed to change password");
      }
    } catch {
      setMessageType("error");
      setMessage("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">
              &larr; Dashboard
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-white">Settings</h1>
          <p className="text-gray-400">Manage your account preferences</p>
        </div>

        {message && (
          <div className={`mb-6 px-4 py-3 rounded-lg border ${
            messageType === "success"
              ? "bg-green-900/30 border-green-500 text-green-400"
              : "bg-red-900/30 border-red-500 text-red-400"
          }`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-violet-400">👤</span> Profile
            </h2>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Email</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-gray-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">MyAnimeList ID</label>
                <input
                  type="text"
                  value={malId}
                  onChange={(e) => setMalId(e.target.value)}
                  placeholder="Optional"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-violet-800 text-white py-3 rounded-xl font-medium transition-all"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-violet-400">🔒</span> Password
            </h2>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-violet-800 text-white py-3 rounded-xl font-medium transition-all"
              >
                {saving ? "Changing..." : "Change Password"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
