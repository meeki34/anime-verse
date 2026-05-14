import { NextResponse } from "next/server";
import { seedDemoUsers } from "@/lib/seed";

export async function GET() {
  try {
    await seedDemoUsers();
    return NextResponse.json({
      message: "Demo users seeded successfully",
      users: [
        { email: "user@animeverse.com", password: "user123", role: "user" },
        { email: "admin@animeverse.com", password: "admin123", role: "admin" },
      ],
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed demo users" },
      { status: 500 }
    );
  }
}

export { GET as POST };
