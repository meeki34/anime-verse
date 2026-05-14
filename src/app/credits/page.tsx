import Link from "next/link";

export default function ImageCreditsPage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-white">Image Credits & Attribution</h1>
          <p className="text-gray-400">
            AnimeVerse uses images sourced from free and legal APIs. All images are property of their respective owners.
          </p>
        </div>

        <div className="bg-gradient-to-r from-violet-900/20 to-purple-900/20 rounded-2xl p-8 mb-8 border border-violet-500/30">
          <h2 className="text-2xl font-bold text-white mb-4">Credit Policy</h2>
          <p className="text-gray-300 mb-4">
            All images displayed on AnimeVerse are sourced from MyAnimeList via the Jikan API. These are publicly available anime cover arts, promotional images, and screenshots.
          </p>
          <p className="text-gray-300">
            If you are an image owner and would like your content removed or credited differently, please contact us at <a href="mailto:credits@animeverse.com" className="text-violet-400 hover:text-violet-300">credits@animeverse.com</a>.
          </p>
        </div>

        <div className="mt-8 bg-gray-900 rounded-xl p-8 border border-gray-800">
          <h2 className="text-2xl font-bold text-white mb-4">Image Sources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">MyAnimeList (via Jikan API)</h3>
              <p className="text-gray-400 text-sm mb-3">
                Anime cover art, character images, and promotional materials are sourced from MyAnimeList through the Jikan API. Jikan is an unofficial, free, and open-source API that provides access to MyAnimeList data.
              </p>
              <a 
                href="https://myanimelist.net" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 text-sm underline mr-4"
              >
                Visit MyAnimeList →
              </a>
              <a 
                href="https://jikan.moe" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 text-sm underline"
              >
                Jikan API Docs →
              </a>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">MyAnimeList Official API</h3>
              <p className="text-gray-400 text-sm mb-3">
                User-specific data (anime lists, profiles, reviews) is synced via the official MyAnimeList API v2 with user consent through OAuth.
              </p>
              <a 
                href="https://myanimelist.net/apiconfig" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 text-sm underline"
              >
                MAL API Portal →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors">
            ← Back to Homepage
          </Link>
        </div>
      </main>
    </div>
  );
}
