import Link from "next/link";

interface UserCardProps {
  username: string;
  animeCount?: number;
  overlap?: number;
  topAnime?: { mal_id: number; image: string }[];
}

export default function UserCard({ username, animeCount, overlap, topAnime }: UserCardProps) {
  return (
    <Link
      href={`/profile/${username}`}
      className="block bg-[#1a1025] rounded-xl border border-[#2d1f4e] p-5 hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-purple-700 rounded-full flex items-center justify-center text-white font-black text-lg flex-shrink-0">
          {username[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white truncate">{username}</h3>
          {overlap !== undefined && (
            <p className="text-sm text-violet-400">{overlap} anime in common</p>
          )}
          {animeCount !== undefined && (
            <p className="text-sm text-[#6b7280] font-mono">{animeCount} tracked</p>
          )}
        </div>
      </div>
      {topAnime && topAnime.length > 0 && (
        <div className="flex gap-2 mt-4">
          {topAnime.slice(0, 3).map((a) => (
            <div
              key={a.mal_id}
              className="w-10 h-14 bg-cover bg-center rounded border border-[#2d1f4e]"
              style={{ backgroundImage: `url('${a.image}')` }}
            />
          ))}
        </div>
      )}
    </Link>
  );
}
