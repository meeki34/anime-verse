import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors text-sm">← Back to Home</Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-6 text-white">Terms of Service</h1>
          <p className="text-gray-400 mb-8">Last updated: May 2026</p>

          <div className="prose prose-invert max-w-none space-y-6">
            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-300 leading-relaxed">
                By accessing or using AnimeVerse, you agree to be bound by these Terms of Service. 
                If you do not agree, please do not use the platform.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">2. User Conduct</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                You agree to use AnimeVerse responsibly and not to:
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>Post spam, hate speech, or explicit content</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>Harass, threaten, or bully other users</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>Attempt to access other users&apos; accounts</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>Use automated tools to scrape or abuse the platform</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-violet-400 mt-1">•</span>
                  <span>Violate any applicable laws or regulations</span>
                </li>
              </ul>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">3. Account Responsibility</h2>
              <p className="text-gray-300 leading-relaxed">
                You are responsible for maintaining the confidentiality of your password and 
                for all activities that occur under your account. Notify us immediately of 
                any unauthorized use.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">4. Content Ownership</h2>
              <p className="text-gray-300 leading-relaxed">
                You retain ownership of content you post (discussions, reviews). By posting, 
                you grant AnimeVerse a non-exclusive license to display your content on the platform. 
                Anime data and images are sourced from MyAnimeList via the Jikan API and belong to their respective owners.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">5. Termination</h2>
              <p className="text-gray-300 leading-relaxed">
                We reserve the right to suspend or terminate accounts that violate these terms, 
                at our sole discretion and without prior notice.
              </p>
            </section>

            <section className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-4">6. Disclaimer</h2>
              <p className="text-gray-300 leading-relaxed">
                AnimeVerse is provided &quot;as is&quot; without warranties of any kind. We are not responsible 
                for the accuracy of anime data sourced from third-party APIs.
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
