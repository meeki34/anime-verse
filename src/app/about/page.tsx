import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors text-sm">← Back to Home</Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-violet-900/20 to-purple-900/20 rounded-2xl p-8 mb-8 border border-violet-500/30 text-center">
            <h1 className="text-4xl font-bold mb-4 text-white">About AnimeVerse</h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              The ultimate anime community platform for discussions, ratings, and news.
            </p>
          </div>

          <div className="space-y-6">
            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Our Mission</h2>
              <p className="text-gray-300 leading-relaxed">
                AnimeVerse was created to bring anime fans together in one place. We provide a platform 
                where you can discover new anime, participate in discussions, share your thoughts through 
                reviews and ratings, and stay up to date with the latest anime news.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-lg p-4">
                  <span className="text-2xl mb-2 block">🎭</span>
                  <h3 className="text-white font-semibold mb-2">Anime Discovery</h3>
                  <p className="text-gray-400 text-sm">Browse and search thousands of anime titles with detailed information.</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <span className="text-2xl mb-2 block">💬</span>
                  <h3 className="text-white font-semibold mb-2">Community Discussions</h3>
                  <p className="text-gray-400 text-sm">Engage in conversations about your favorite shows and characters.</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <span className="text-2xl mb-2 block">📊</span>
                  <h3 className="text-white font-semibold mb-2">Ratings & Reviews</h3>
                  <p className="text-gray-400 text-sm">Rate anime and write detailed reviews for the community.</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <span className="text-2xl mb-2 block">📰</span>
                  <h3 className="text-white font-semibold mb-2">News & Updates</h3>
                  <p className="text-gray-400 text-sm">Stay informed with the latest anime announcements and news.</p>
                </div>
              </div>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Technology</h2>
              <p className="text-gray-300 leading-relaxed">
                Built with Next.js, TypeScript, and Tailwind CSS. Anime data powered by the Jikan API 
                (unofficial MyAnimeList API). User authentication via JWT with optional MyAnimeList OAuth integration.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Open Source</h2>
              <p className="text-gray-300 leading-relaxed">
                AnimeVerse is an open-source project. We believe in transparency and community-driven development. 
                Contributions, bug reports, and feature suggestions are welcome.
              </p>
            </section>
          </div>

          <div className="mt-8 text-center">
            <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors">
              ← Back to Homepage
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
