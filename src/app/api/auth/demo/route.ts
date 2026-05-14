import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  if (email === "demo@example.com" && password === "demo123") {
    return NextResponse.json({ message: "Demo login successful" });
  }

  return NextResponse.json(
    { error: "Invalid credentials (try demo@example.com/demo123 for demo)" },
    { status: 401 }
  );
}
