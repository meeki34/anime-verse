"use client";

import Link from "next/link";
import { useState } from "react";

interface AnimeCardProps {
  mal_id: number;
  title: string;
  image: string;
  score?: number;
  type?: string;
  episodes?: number;
  genres?: string[];
  inList?: boolean;
  isFavorite?: boolean;
  onAdd?: (mal_id: number) => void;
}

export default function AnimeCard({
  mal_id,
  title,
  image,
  score,
  type,
  episodes,
  genres,
  inList,
  isFavorite,
  onAdd,
}: AnimeCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/anime/${mal_id}`}
      className="group block bg-[#1a1025] rounded-xl border border-[#2d1f4e] overflow-hidden hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-[#1a1025]">
        {imgError || !image ? (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-10 h-10 text-[#2d1f4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        ) : (
          <img
            src={image}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        {score && score > 0 && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-black px-2 py-1 rounded-lg">
            {score}
          </div>
        )}
        {(inList || isFavorite) && (
          <div
            className={`absolute left-0 top-0 bottom-0 w-1 ${isFavorite ? "bg-pink-500" : "bg-violet-500"}`}
          />
        )}
        {onAdd && !inList && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span
              onClick={(e) => {
                e.preventDefault();
                onAdd(mal_id);
              }}
              className="bg-violet-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors"
            >
              + Add to List
            </span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-bold text-white group-hover:text-violet-400 transition-colors line-clamp-2 text-sm leading-tight">
          {title}
        </h3>
        <div className="flex items-center gap-2 mt-2 text-xs text-[#6b7280] font-mono">
          {episodes !== undefined && <span>{episodes} ep</span>}
          {type && <span>{type}</span>}
        </div>
        {genres && genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="text-[10px] text-violet-300 border border-violet-500/30 rounded-full px-2 py-0.5"
              >
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
