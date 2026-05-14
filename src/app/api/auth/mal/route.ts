import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const MAL_CLIENT_ID = process.env.MAL_CLIENT_ID || "your-mal-client-id";
const CALLBACK_URL = process.env.CALLBACK_URL || "http://localhost:3000/api/auth/mal/callback";

function generateCodeVerifier() {
  const array = new Uint8Array(64);
  crypto.getRandomValues(array);
  return Array.from(array, dec => ('0' + dec.toString(16)).slice(-2)).join('');
}

export async function GET() {
  const state = Math.random().toString(36).substring(7);
  const codeVerifier = generateCodeVerifier();

  const cookieStore = await cookies();
  cookieStore.set("mal_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 30,
  });
  cookieStore.set("mal_code_verifier", codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 30,
  });

  const authUrl = new URL("https://myanimelist.net/v1/oauth2/authorize");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", MAL_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", CALLBACK_URL);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeVerifier);
  authUrl.searchParams.set("code_challenge_method", "plain");

  return NextResponse.redirect(authUrl.toString());
}
