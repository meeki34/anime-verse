import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function PATCH(request: Request) {
  const user = await getUserFromCookies();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { username, malId } = body;

    const database = getDatabase();

    if (username && username !== user.username) {
      const existing = database.prepare(
        `SELECT id FROM users WHERE username = ? AND id != ?`
      ).get(username, user.userId);

      if (existing) {
        return NextResponse.json(
          { error: "Username already taken" },
          { status: 400 }
        );
      }

      database.prepare(
        `UPDATE users SET username = ? WHERE id = ?`
      ).run(username, user.userId);
    }

    if (malId !== undefined) {
      database.prepare(
        `UPDATE users SET mal_id = ? WHERE id = ?`
      ).run(malId || null, user.userId);
    }

    return NextResponse.json({ message: "Profile updated" });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
