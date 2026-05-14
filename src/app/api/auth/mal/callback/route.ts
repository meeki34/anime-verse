import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import axios from "axios";
import { getUserFromCookies } from "@/lib/auth";
import { createUser, findUserByMalId, updateUserMalId, getDatabase } from "@/lib/db";
import { generateToken } from "@/lib/auth";

const MAL_CLIENT_ID = process.env.MAL_CLIENT_ID || "your-mal-client-id";
const MAL_CLIENT_SECRET = process.env.MAL_CLIENT_SECRET || "your-mal-client-secret";
const CALLBACK_URL = process.env.CALLBACK_URL || "http://localhost:3000/api/auth/mal/callback";

interface MalUser {
  id: number;
  name: string;
  picture: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieStore = await cookies();
  const storedState = cookieStore.get("mal_oauth_state")?.value;
  const codeVerifier = cookieStore.get("mal_code_verifier")?.value;

  cookieStore.delete("mal_oauth_state");
  cookieStore.delete("mal_code_verifier");

  if (!code || !state || state !== storedState || !codeVerifier) {
    return NextResponse.json({ error: "Invalid authentication state" }, { status: 400 });
  }

  try {
    const tokenResponse = await axios.post(
      "https://myanimelist.net/v1/oauth2/token",
      `client_id=${MAL_CLIENT_ID}&client_secret=${MAL_CLIENT_SECRET}&code=${code}&code_verifier=${codeVerifier}&redirect_uri=${CALLBACK_URL}&grant_type=authorization_code`,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token } = tokenResponse.data;

    const userRes = await axios.get("https://api.myanimelist.net/v2/users/@me", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const malUser = userRes.data as MalUser;
    const malId = String(malUser.id);

    let localUser = findUserByMalId(malId);

    if (!localUser) {
      const existingUser = await getUserFromCookies();

      if (existingUser) {
        updateUserMalId(existingUser.userId, malId);
        localUser = findUserByMalId(malId);
      } else {
        const email = `mal_${malId}@animeverse.com`;
        const username = malUser.name;
        const result = await createUser(email, username, malId, "user", malId);

        if (!result.success || !result.userId) {
          const db = getDatabase();
          const fallback = db.prepare(
            `SELECT id, email, username, role, mal_id FROM users WHERE mal_id = ?`
          ).get(malId) as { id: string; email: string; username: string; role: "user" | "admin"; mal_id: string } | undefined;

          if (fallback) {
            localUser = { userId: fallback.id, email: fallback.email, username: fallback.username, role: fallback.role, malId: fallback.mal_id };
          } else {
            return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
          }
        } else {
          localUser = { userId: result.userId, email, username, role: "user" as const, malId };
        }
      }
    }

    if (!localUser) {
      return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
    }

    const token = generateToken({
      userId: localUser.userId,
      email: localUser.email,
      username: localUser.username,
      role: localUser.role,
      malId: localUser.malId,
    });

    const redirect = NextResponse.redirect(new URL("/home", request.url));
    redirect.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return redirect;
  } catch (error) {
    console.error("MAL OAuth Error:", error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
