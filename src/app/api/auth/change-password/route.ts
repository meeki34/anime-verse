import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(request: Request) {
  const user = await getUserFromCookies();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const database = getDatabase();

    const row = database.prepare(
      `SELECT password FROM users WHERE id = ?`
    ).get(user.userId) as { password: string } | undefined;

    if (!row) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const passwordMatch = await bcrypt.compare(currentPassword, row.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    database.prepare(
      `UPDATE users SET password = ? WHERE id = ?`
    ).run(hashedPassword, user.userId);

    return NextResponse.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { error: "Failed to change password" },
      { status: 500 }
    );
  }
}
