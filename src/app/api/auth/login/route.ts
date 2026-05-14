import { NextResponse } from "next/server";
import { verifyUser } from "@/lib/db";
import { generateToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const result = await verifyUser(email, password);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const token = generateToken({
      userId: result.user!.userId,
      email: result.user!.email,
      username: result.user!.username,
      role: result.user!.role,
      malId: result.user!.malId || null,
    });

    const response = NextResponse.json({
      message: "Login successful",
      token,
      user: {
        email: result.user!.email,
        username: result.user!.username,
        role: result.user!.role as "user" | "admin",
        malId: result.user!.malId || null,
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
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}