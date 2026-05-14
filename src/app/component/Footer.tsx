import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-gray-800 py-8 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="text-xl font-bold text-violet-500 mb-4 block hover:text-violet-400 transition-colors">
              AnimeVerse
            </Link>
            <p className="text-gray-400 text-sm">
              The ultimate anime community platform for discussions, ratings, and news.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/anime" className="hover:text-violet-400 transition-colors">Discover Anime</Link></li>
              <li><Link href="/community" className="hover:text-violet-400 transition-colors">Community</Link></li>
              <li><Link href="/news" className="hover:text-violet-400 transition-colors">News</Link></li>
              <li><Link href="/my-list" className="hover:text-violet-400 transition-colors">My List</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/help" className="hover:text-violet-400 transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-violet-400 transition-colors">Contact</Link></li>
              <li><Link href="/credits" className="hover:text-violet-400 transition-colors">Image Credits</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/privacy" className="hover:text-violet-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-violet-400 transition-colors">Terms of Service</Link></li>
              <li><Link href="/about" className="hover:text-violet-400 transition-colors">About Us</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          © 2026 AnimeVerse. All rights reserved. Images sourced from MyAnimeList via Jikan API.
        </div>
      </div>
    </footer>
  );
}
