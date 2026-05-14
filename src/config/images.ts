export interface ImageCredit {
  url: string;
  credit: string;
  sourceUrl?: string;
}

export const images: Record<string, ImageCredit> = {
  heroBackground: {
    url: "https://cdn.myanimelist.net/images/anime/1613/142655.jpg",
    credit: "MyAnimeList via Jikan API",
    sourceUrl: "https://myanimelist.net"
  },
  animeBanner1: {
    url: "https://cdn.myanimelist.net/images/anime/1160/138465.jpg",
    credit: "MyAnimeList via Jikan API",
    sourceUrl: "https://myanimelist.net"
  },
  animeBanner2: {
    url: "https://cdn.myanimelist.net/images/anime/1444/140760.jpg",
    credit: "MyAnimeList via Jikan API",
    sourceUrl: "https://myanimelist.net"
  },
  communityHero: {
    url: "https://cdn.myanimelist.net/images/anime/1667/142516.jpg",
    credit: "MyAnimeList via Jikan API",
    sourceUrl: "https://myanimelist.net"
  },
  newsBackground: {
    url: "https://cdn.myanimelist.net/images/anime/1486/137168.jpg",
    credit: "MyAnimeList via Jikan API",
    sourceUrl: "https://myanimelist.net"
  }
};

export function getImageCredit(imageKey: string): ImageCredit | undefined {
  return images[imageKey];
}
