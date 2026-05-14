"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ToastContainer from "./Toast";

export default function Header() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((d) => { if (d?.authenticated) setUser(d.user); })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUserMenu(false);
    router.push("/auth/login");
  };

  const navLinks = [
    { href: "/home", label: "Home" },
    { href: "/anime", label: "Discover" },
    { href: "/free", label: "Free Anime" },
    { href: "/my-list", label: "My List" },
    { href: "/community", label: "Community" },
    { href: "/news", label: "News" },
    { href: "/users", label: "Users" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0f0a1a]/80 backdrop-blur-md border-b border-[#2d1f4e]">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-black tracking-tight bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent"
          >
            AnimeVerse
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-300 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/anime" className="text-gray-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenu(!userMenu)}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center text-white text-sm font-bold"
                >
                  {user.username[0].toUpperCase()}
                </button>
                {userMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenu(false)} />
                    <div className="absolute right-0 top-10 z-20 w-48 bg-[#1a1025] border border-[#2d1f4e] rounded-xl shadow-2xl py-2">
                      <p className="px-4 py-2 text-sm text-gray-300 border-b border-[#2d1f4e] truncate">
                        {user.username}
                      </p>
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenu(false)}
                        className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-violet-600/20 transition-colors"
                      >
                        Dashboard
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserMenu(false)}
                        className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-violet-600/20 transition-colors"
                      >
                        Profile
                      </Link>
                      <Link
                        href="/my-list"
                        onClick={() => setUserMenu(false)}
                        className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-violet-600/20 transition-colors"
                      >
                        My List
                      </Link>
                      <Link
                        href="/auth/mal"
                        onClick={() => setUserMenu(false)}
                        className="block px-4 py-2 text-sm text-orange-400 hover:text-orange-300 hover:bg-orange-600/20 transition-colors"
                      >
                        Connect MAL
                      </Link>
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenu(false)}
                          className="block px-4 py-2 text-sm text-amber-400 hover:text-amber-300 hover:bg-amber-600/20 transition-colors"
                        >
                          Admin Panel
                        </Link>
                      )}
                      <hr className="my-1 border-[#2d1f4e]" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-600/20 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>

          <button
            className="md:hidden text-gray-300 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden fixed inset-0 top-16 z-40 bg-[#0f0a1a] border-t border-[#2d1f4e]">
            <nav className="flex flex-col p-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-lg text-gray-300 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <hr className="border-[#2d1f4e]" />
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="text-lg text-gray-300 hover:text-white">Dashboard</Link>
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="text-lg text-gray-300 hover:text-white">Profile</Link>
                  <Link href="/auth/mal" onClick={() => setMenuOpen(false)} className="text-lg text-orange-400 hover:text-orange-300">Connect MAL</Link>
                  {user.role === "admin" && (
                    <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-lg text-amber-400 hover:text-amber-300">Admin</Link>
                  )}
                  <button onClick={handleLogout} className="text-left text-lg text-red-400 hover:text-red-300">Logout</button>
                </>
              ) : (
                <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="text-lg text-violet-400 hover:text-violet-300">Sign In</Link>
              )}
            </nav>
          </div>
        )}
      </div>
      <ToastContainer />
    </header>
  );
}
