import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  try {
    const database = getDatabase();

    let rows: Array<{
      id: string;
      username: string;
      role: string;
      anime_count: number;
    }>;

    if (query) {
      rows = database.prepare(
        `SELECT u.id, u.username, u.role,
                (SELECT COUNT(*) FROM anime_list WHERE user_id = u.id) as anime_count
         FROM users u
         WHERE u.username LIKE ? AND u.role = 'user'
         ORDER BY anime_count DESC
         LIMIT 50`
      ).all(`%${query}%`) as typeof rows;
    } else {
      rows = database.prepare(
        `SELECT u.id, u.username, u.role,
                (SELECT COUNT(*) FROM anime_list WHERE user_id = u.id) as anime_count
         FROM users u
         WHERE u.role = 'user'
         ORDER BY anime_count DESC
         LIMIT 50`
      ).all() as typeof rows;
    }

    return NextResponse.json({
      users: rows.map((row) => ({
        id: row.id,
        username: row.username,
        animeCount: row.anime_count,
      })),
    });
  } catch (error) {
    console.error("List users error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
