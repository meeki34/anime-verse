'use client';

import { useEffect, useState } from "react";
import Header from "@/app/component/Header";
import SSEIndicator from "@/app/component/SSEIndicator";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  image?: string;
}

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    // Initial fetch
    fetch('/api/news')
      .then(res => res.json())
      .then(data => {
        setNews(data.data.news || []);
        setLastUpdated(data.data.lastUpdated || '');
      })
      .catch(err => console.error('Initial fetch error:', err));

    // SSE connection for realtime updates
    const eventSource = new EventSource('/api/news/stream');

    eventSource.onopen = () => {
      setIsConnected(true);
      console.log('SSE connection established');
    };

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'initial' || parsed.type === 'update') {
          setNews(parsed.data);
          setLastUpdated(new Date().toISOString());
        }
      } catch (err) {
        console.error('Error parsing SSE data:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      setIsConnected(false);
      eventSource.close();
      
      // Fallback to polling if SSE fails
      const pollInterval = setInterval(() => {
        fetch('/api/news')
          .then(res => res.json())
          .then(data => {
            setNews(data.data.news || []);
            setLastUpdated(data.data.lastUpdated || '');
          })
          .catch(err => console.error('Polling fetch error:', err));
      }, 30000);

      return () => clearInterval(pollInterval);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  const featuredNews = news[0];
  const recentNews = news.slice(1, 4);

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-white">Anime News & Updates</h1>
            <SSEIndicator connected={isConnected} />
          </div>
          <p className="text-[#6b7280]">
            Stay updated with the latest anime announcements and news
            {lastUpdated && ` • Last updated: ${formatTimeAgo(lastUpdated)}`}
          </p>
        </div>

        {news.length === 0 ? (
          <div className="bg-[#1a1025] rounded-xl p-8 border border-[#2d1f4e] text-center">
            <p className="text-[#6b7280]">Loading news...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="md:col-span-2">
                {featuredNews && (
                  <div className="bg-[#1a1025] rounded-xl overflow-hidden border border-[#2d1f4e] group">
                    <a href={featuredNews.url} target="_blank" rel="noopener noreferrer">
                      <div className="aspect-video bg-[#1a1025] overflow-hidden">
                        {featuredNews.image ? (
                          <div
                            className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                            style={{ backgroundImage: `url('${featuredNews.image}')` }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg className="w-16 h-16 text-[#2d1f4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </a>
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-violet-600 text-white px-3 py-1 rounded-lg text-xs">Breaking News</span>
                        <span className="text-[#6b7280] text-sm">{formatTimeAgo(featuredNews.publishedAt)}</span>
                        <span className="text-gray-500 text-sm">• {featuredNews.source}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mb-3">{featuredNews.title}</h2>
                      <p className="text-gray-300 mb-4 line-clamp-3">
                        {featuredNews.description}
                      </p>
                      <a href={featuredNews.url} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 transition-colors">
                        Read Full Story →
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-1">
                <div className="bg-[#1a1025] rounded-xl p-6 border border-[#2d1f4e] h-full">
                  <h2 className="text-xl font-semibold text-white mb-4">Recent Announcements</h2>
                  <div className="space-y-4">
                    {recentNews.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                          {item.image ? (
                            <div className="w-16 h-16 bg-cover bg-center rounded-lg" style={{ backgroundImage: `url('${item.image}')` }}></div>
                          ) : (
                            <div className="w-16 h-16 bg-[#0f0a1a] rounded-lg flex items-center justify-center">
                              <svg className="w-6 h-6 text-[#2d1f4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                              </svg>
                            </div>
                          )}
                        </a>
                        <div className="flex-1">
                          <p className="text-xs text-[#6b7280] mb-1">{formatTimeAgo(item.publishedAt)}</p>
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm text-white hover:text-violet-400 transition-colors line-clamp-2">
                            {item.title}
                          </a>
                          <p className="text-xs text-gray-500 mt-1">{item.source}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-white mb-4">Latest News</h2>
              <div className="bg-[#1a1025] rounded-xl overflow-hidden border border-[#2d1f4e]">
                <div className="divide-y divide-gray-800">
                  {news.map((item) => (
                    <div key={item.id} className="p-6 hover:bg-[#0f0a1a]/50 transition-colors">
                      <div className="flex items-start gap-4">
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                          {item.image ? (
                            <div className="w-24 h-24 bg-cover bg-center rounded-lg" style={{ backgroundImage: `url('${item.image}')` }}></div>
                          ) : (
                            <div className="w-24 h-24 bg-[#0f0a1a] rounded-lg flex items-center justify-center">
                              <svg className="w-8 h-8 text-[#2d1f4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                              </svg>
                            </div>
                          )}
                        </a>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-violet-400 text-xs font-medium">{item.source}</span>
                            <span className="text-gray-500 text-xs">•</span>
                            <span className="text-[#6b7280] text-xs">{formatTimeAgo(item.publishedAt)}</span>
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                          <p className="text-gray-300 text-sm line-clamp-2 mb-3">{item.description}</p>
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 text-sm transition-colors">
                            Read More →
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
