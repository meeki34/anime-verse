import { NextResponse } from "next/server";
import axios from "axios";

const MAL_CLIENT_ID = process.env.MAL_CLIENT_ID || "your-mal-client-id";

interface MalReviewUser {
  name: string;
  images: { jpg: { image_url: string } };
}

interface MalReviewFlags {
  is_spoiler: boolean;
}

interface MalReview {
  id: number;
  user: MalReviewUser;
  content: string;
  rating: number;
  date: string;
  flags: MalReviewFlags;
  helpful_votes: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const animeId = searchParams.get("animeId");

  if (!animeId) {
    return NextResponse.json(
      { error: "Anime ID is required" },
      { status: 400 }
    );
  }

  try {
    const response = await axios.get<{ data: MalReview[] }>(
      `https://api.myanimelist.net/v2/anime/${animeId}/reviews`,
      {
        headers: { Authorization: `Bearer ${MAL_CLIENT_ID}` },
      }
    );

    const reviews = response.data.data.map((review) => ({
      id: review.id,
      user: {
        name: review.user.name,
        image: review.user.images.jpg.image_url,
      },
      content: review.content,
      rating: review.rating,
      date: review.date,
      isSpoiler: review.flags.is_spoiler,
      totalHelpful: review.helpful_votes,
    }));

    return NextResponse.json({
      data: reviews,
    });
  } catch (error) {
    console.error("Get Reviews Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
