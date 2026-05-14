"use client";

import { useState } from "react";

interface ImageCreditProps {
  credit: string;
  sourceUrl?: string;
  className?: string;
}

export default function ImageCredit({ credit, sourceUrl, className = "" }: ImageCreditProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`text-xs text-gray-500 mt-2 ${className}`}>
      {sourceUrl ? (
        <a 
          href={sourceUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-violet-400 transition-colors"
          onClick={(e) => {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }}
        >
          🖼️ Source: {credit} {isExpanded ? '▲' : '▼'}
        </a>
      ) : (
        <span>🖼️ Source: {credit}</span>
      )}
      {isExpanded && (
        <div className="mt-2 p-3 bg-gray-900 rounded-lg border border-gray-800">
          <p className="text-gray-400 mb-2">
            Image provided by <strong className="text-violet-400">{credit}</strong>.
          </p>
          <a 
            href={sourceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-violet-500 hover:text-violet-400 underline text-sm"
          >
            View Source →
          </a>
        </div>
      )}
    </div>
  );
}
