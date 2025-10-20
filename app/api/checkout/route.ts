/**
 * API Route: Create Stripe Checkout Session
 * POST /api/checkout
 */

import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";
import { getOrCreateUser } from "@/lib/db";
import { CREDIT_PACKAGES } from "@/lib/credits";
import { z } from "zod";

const CheckoutSchema = z.object({
  packageId: z.string(),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { packageId, email } = CheckoutSchema.parse(body);

    // Find the credit package
    const creditPackage = CREDIT_PACKAGES.find((pkg) => pkg.id === packageId);
    if (!creditPackage) {
      return NextResponse.json(
        { error: "Invalid credit package" },
        { status: 400 }
      );
    }

    // Get or create user
    const user = await getOrCreateUser(email);

    // Get base URL for redirect URLs
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;

    // Create Stripe checkout session
    const session = await createCheckoutSession({
      priceId: creditPackage.priceId,
      userId: user.id,
      email: user.email,
      credits: creditPackage.credits,
      successUrl: `${baseUrl}/?success=true&credits=${creditPackage.credits}`,
      cancelUrl: `${baseUrl}/?canceled=true`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
