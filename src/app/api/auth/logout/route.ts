import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  cookieStore.delete("mal_oauth_state");

  return NextResponse.json({ message: "Successfully logged out" });
}
