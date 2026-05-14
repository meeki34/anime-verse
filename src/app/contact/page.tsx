import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-black">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-violet-400 hover:text-violet-300 transition-colors text-sm">← Back to Home</Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-violet-900/20 to-purple-900/20 rounded-2xl p-8 mb-8 border border-violet-500/30">
            <h1 className="text-4xl font-bold mb-4 text-white">Contact Us</h1>
            <p className="text-xl text-gray-300">Have a question, suggestion, or issue? We&apos;d love to hear from you.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <div className="text-3xl mb-4">📧</div>
              <h2 className="text-xl font-semibold text-white mb-2">Email</h2>
              <p className="text-gray-400 mb-2">For general inquiries:</p>
              <a href="mailto:hello@animeverse.com" className="text-violet-400 hover:text-violet-300 transition-colors">
                hello@animeverse.com
              </a>
              <p className="text-gray-400 mt-4 mb-2">For image credit concerns:</p>
              <a href="mailto:credits@animeverse.com" className="text-violet-400 hover:text-violet-300 transition-colors">
                credits@animeverse.com
              </a>
              <p className="text-gray-400 mt-4 mb-2">For privacy matters:</p>
              <a href="mailto:privacy@animeverse.com" className="text-violet-400 hover:text-violet-300 transition-colors">
                privacy@animeverse.com
              </a>
            </div>

            <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <div className="text-3xl mb-4">💬</div>
              <h2 className="text-xl font-semibold text-white mb-2">Community</h2>
              <p className="text-gray-400 mb-4">
                Join our community discussions on the platform for the fastest help from fellow users.
              </p>
              <Link href="/community" className="text-violet-400 hover:text-violet-300 transition-colors">
                Visit Community →
              </Link>
            </div>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold text-white mb-4">Response Times</h2>
            <div className="space-y-3 text-gray-300">
              <p>We aim to respond to all inquiries within 24-48 hours during business days.</p>
              <p>For urgent issues, please reach out via the community discussions where other members or admins may assist faster.</p>
            </div>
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
