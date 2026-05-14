import { NextResponse } from "next/server";
import { getUserFromCookies, generateToken } from "@/lib/auth";
import { findUserByMalId, updateUserMalId, createUser, getDatabase } from "@/lib/db";
import { cookies } from "next/headers";
import axios from "axios";

export async function POST(request: Request) {
  try {
    const { username } = await request.json();

    if (!username || typeof username !== "string") {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // Verify the user actually exists on Jikan API
    try {
      await axios.get(`https://api.jikan.moe/v4/users/${username}`, { timeout: 5000 });
    } catch (e) {
      if (axios.isAxiosError(e) && e.response && e.response.status === 404) {
        return NextResponse.json({ error: "MyAnimeList user not found" }, { status: 404 });
      }
      // If rate limited or other error, proceed anyway, we just trust the user
    }

    let localUser = findUserByMalId(username);

    if (!localUser) {
      const existingUser = await getUserFromCookies();

      if (existingUser) {
        updateUserMalId(existingUser.userId, username);
        localUser = findUserByMalId(username);
      } else {
        const email = `mal_${username}@animeverse.com`;
        const result = await createUser(email, username, username, "user", username);

        if (!result.success || !result.userId) {
          const db = getDatabase();
          const fallback = db.prepare(
            `SELECT id, email, username, role, mal_id FROM users WHERE mal_id = ?`
          ).get(username) as { id: string; email: string; username: string; role: "user" | "admin"; mal_id: string } | undefined;

          if (fallback) {
            localUser = { userId: fallback.id, email: fallback.email, username: fallback.username, role: fallback.role, malId: fallback.mal_id };
          } else {
            return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
          }
        } else {
          localUser = { userId: result.userId, email, username, role: "user" as const, malId: username };
        }
      }
    }

    if (!localUser) {
      return NextResponse.json({ error: "Connection failed" }, { status: 500 });
    }

    const token = generateToken({
      userId: localUser.userId,
      email: localUser.email,
      username: localUser.username,
      role: localUser.role,
      malId: localUser.malId,
    });

    const response = NextResponse.json({ success: true, user: localUser });
    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("MAL Connect Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
