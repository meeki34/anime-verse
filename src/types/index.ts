export interface JikanAnime {
  mal_id: number;
  title: string;
  synopsis?: string;
  images?: {
    webp?: {
      image_url?: string;
    };
  };
}

export interface AnimeListItem {
  mal_id: number;
  title: string;
  image: string | null;
  status: string;
  episodes_watched: number;
  score: number;
  is_favorite: number;
  updated_at: string;
}

export interface UserRow {
  id: string;
  email: string;
  username: string;
  password: string;
  role: "user" | "admin";
  mal_id: string | null;
}

export interface DiscussionRow {
  id: number;
  title: string;
  content: string;
  author: string;
  avatar: string;
  category: string;
  replies: number;
  views: number;
  votes: number;
  is_pinned: number;
  user_id: string;
  created_at: string;
}
