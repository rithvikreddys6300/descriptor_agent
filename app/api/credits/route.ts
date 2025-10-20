/**
 * API Route: Get User Credits
 * GET /api/credits?email=user@example.com
 */

import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { error: "Email parameter is required" },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { error: "User not found", credits: 0 },
        { status: 404 }
      );
    }

    return NextResponse.json({
      email: user.email,
      credits: user.credits,
      userId: user.id,
    });
  } catch (error) {
    console.error("Credits check error:", error);
    return NextResponse.json(
      { error: "Failed to check credits" },
      { status: 500 }
    );
  }
}
