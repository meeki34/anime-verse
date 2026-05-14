import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Footer from "./component/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AnimeVerse - Your Anime Community",
  description: "Discuss anime, rate shows, and connect with anime fans worldwide. Integrated with MyAnimeList.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-full flex flex-col bg-[#0f0a1a] text-white font-sans">
        {children}
        <Footer />
      </body>
    </html>
  );
}
