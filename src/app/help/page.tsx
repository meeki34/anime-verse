import Link from "next/link";

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors text-sm">← Back to Home</Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-violet-900/20 to-purple-900/20 rounded-2xl p-8 mb-8 border border-violet-500/30">
            <h1 className="text-4xl font-bold mb-4 text-white">Help Center</h1>
            <p className="text-xl text-gray-300">Frequently asked questions and guides for using AnimeVerse.</p>
          </div>

          <div className="space-y-6">
            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Getting Started</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How do I create an account?</h3>
                  <p className="text-gray-400">Click &quot;Sign In&quot; in the header, then choose &quot;Create Account&quot;. Enter your email, username, and password to register.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How do I find anime?</h3>
                  <p className="text-gray-400">Visit the <Link href="/anime" className="text-violet-400 hover:text-violet-300">Discover</Link> page to browse trending anime or search by title, genre, or type.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">What is MyAnimeList sync?</h3>
                  <p className="text-gray-400">You can connect your MyAnimeList account via OAuth to sync your anime list, watch status, and scores automatically.</p>
                </div>
              </div>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Account & Profile</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How do I change my password?</h3>
                  <p className="text-gray-400">Go to your <Link href="/dashboard/settings" className="text-violet-400 hover:text-violet-300">Dashboard Settings</Link> to update your password.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Can I delete my account?</h3>
                  <p className="text-gray-400">Contact us through the <Link href="/contact" className="text-violet-400 hover:text-violet-300">Contact page</Link> to request account deletion.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">I forgot my password</h3>
                  <p className="text-gray-400">Password reset is not yet available. Please contact support for assistance.</p>
                </div>
              </div>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Community</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How do I start a discussion?</h3>
                  <p className="text-gray-400">Go to the <Link href="/community" className="text-violet-400 hover:text-violet-300">Community</Link> page and click &quot;Start New Topic&quot;. Choose a category and write your post.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How are discussions moderated?</h3>
                  <p className="text-gray-400">Admins review reported content and can pin, hide, or delete discussions that violate our Terms of Service.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">How do I report inappropriate content?</h3>
                  <p className="text-gray-400">Reporting is not yet implemented. Please contact an admin directly or use the Contact page.</p>
                </div>
              </div>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">Technical Issues</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">The site is slow or not loading</h3>
                  <p className="text-gray-400">AnimeVerse relies on the Jikan API which may experience rate limits. Try refreshing after a few seconds.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Images are not displaying</h3>
                  <p className="text-gray-400">Anime images are loaded from MyAnimeList via the Jikan API. If images fail to load, they may be temporarily unavailable from the source.</p>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-400 mb-4">Still need help?</p>
            <Link href="/contact" className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-block">
              Contact Support
            </Link>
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
