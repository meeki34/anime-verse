"use client";

import { useState, useEffect } from "react";

interface CaptchaProps {
  onVerify: (valid: boolean) => void;
}

export default function Captcha({ onVerify }: CaptchaProps) {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    onVerify(checked);
  }, [checked, onVerify]);

  return (
    <div className="bg-[#0f0a1a] border border-[#2d1f4e] rounded-lg p-4 flex items-center gap-3 select-none">
      <div
        onClick={() => setChecked(!checked)}
        className={`w-6 h-6 rounded border-2 flex items-center justify-center cursor-pointer transition-all ${
          checked
            ? "bg-violet-600 border-violet-600"
            : "border-[#2d1f4e] hover:border-violet-500"
        }`}
      >
        {checked && (
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-300">I&apos;m not a robot</p>
      </div>
      <div className="flex items-center gap-1.5">
        <svg className="w-7 h-7 text-gray-500" viewBox="0 0 48 48" fill="none">
          <rect width="48" height="48" rx="8" fill="currentColor" opacity="0.15" />
          <text x="24" y="30" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="bold" opacity="0.6">AI</text>
        </svg>
      </div>
    </div>
  );
}
