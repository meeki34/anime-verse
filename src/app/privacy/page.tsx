import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors text-sm">← Back to Home</Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-6 text-white">Privacy Policy</h1>
          <p className="text-gray-400 mb-8">Last updated: May 2026</p>

          <div className="prose prose-invert max-w-none space-y-6">
            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">1. Information We Collect</h2>
              <p className="text-gray-300 leading-relaxed">
                When you create an account on AnimeVerse, we collect your email address, username, and a password (stored as a bcrypt hash). 
                If you connect via MyAnimeList OAuth, we store your MAL profile ID and basic profile information.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">2. How We Use Your Data</h2>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>To authenticate you and maintain your session</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>To display your anime list and activity on your profile</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>To moderate discussions and prevent abuse</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>To improve the platform based on usage patterns</span>
                </li>
              </ul>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">3. Data Sharing</h2>
              <p className="text-gray-300 leading-relaxed">
                We do not sell your personal data. Your username and public activity (discussions, reviews) 
                are visible to other users. Your email is never publicly displayed.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">4. Third-Party Services</h2>
              <p className="text-gray-300 leading-relaxed">
                AnimeVerse uses the Jikan API (unofficial MyAnimeList API) to fetch anime data and images. 
                If you use MAL OAuth login, your data is shared with MyAnimeList according to their privacy policy.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">5. Your Rights</h2>
              <p className="text-gray-300 leading-relaxed">
                You may request deletion of your account and associated data at any time by contacting us. 
                You can also update or remove your anime list entries through your dashboard settings.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">6. Contact</h2>
              <p className="text-gray-300 leading-relaxed">
                For privacy-related inquiries, please contact us at <a href="mailto:privacy@animeverse.com" className="text-violet-400 hover:text-violet-300">privacy@animeverse.com</a>.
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
