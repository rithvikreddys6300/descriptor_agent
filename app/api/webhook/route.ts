/**
 * API Route: Stripe Webhook Handler
 * POST /api/webhook
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature, handlePaymentSuccess } from "@/lib/stripe";
import { addCredits } from "@/lib/db";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature header" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(body, signature);

    // Handle different event types
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        // Only handle paid sessions
        if (session.payment_status === "paid") {
          const { userId, credits, email } = await handlePaymentSuccess(
            session
          );

          // Add credits to user account
          await addCredits(
            userId,
            credits,
            `Purchased ${credits} credits`,
            {
              sessionId: session.id,
              paymentIntent: session.payment_intent,
              amountTotal: session.amount_total,
              currency: session.currency,
            }
          );

          console.log(
            `✅ Added ${credits} credits to user ${email} (${userId})`
          );
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.error("❌ Payment failed:", paymentIntent.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 400 }
    );
  }
}
