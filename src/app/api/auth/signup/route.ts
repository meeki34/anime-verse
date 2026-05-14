import { NextResponse } from "next/server";
import { createUser } from "@/lib/db";
import { generateToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, username, password, malId } = body;

    if (!email || !username || !password) {
      return NextResponse.json(
        { error: "Email, username, and password are required" },
        { status: 400 }
      );
    }

    const result = await createUser(email, username, password, "user", malId);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const token = generateToken({
      userId: result.userId!,
      email,
      username,
      role: "user",
      malId: malId || null,
    });

    const response = NextResponse.json({
      message: "Signup successful",
      token,
      user: {
        email,
        username,
        role: "user",
        malId: malId || null,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Signup failed" }, { status: 500 });
  }
}