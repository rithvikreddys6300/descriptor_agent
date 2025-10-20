/**
 * Stripe Payment Gateway Integration
 */

import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set in environment variables");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
  typescript: true,
});

export interface CreateCheckoutSessionParams {
  priceId: string;
  userId: string;
  email: string;
  credits: number;
  successUrl: string;
  cancelUrl: string;
}

/**
 * Create a Stripe Checkout session for credit purchase
 */
export async function createCheckoutSession(
  params: CreateCheckoutSessionParams
): Promise<Stripe.Checkout.Session> {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price: params.priceId,
        quantity: 1,
      },
    ],
    customer_email: params.email,
    metadata: {
      userId: params.userId,
      credits: params.credits.toString(),
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });

  return session;
}

/**
 * Verify Stripe webhook signature
 */
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  }

  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

/**
 * Handle successful payment
 */
export async function handlePaymentSuccess(
  session: Stripe.Checkout.Session
): Promise<{
  userId: string;
  credits: number;
  email: string;
}> {
  const userId = session.metadata?.userId;
  const credits = parseInt(session.metadata?.credits || "0");
  const email = session.customer_email || session.customer_details?.email;

  if (!userId || !credits || !email) {
    throw new Error("Invalid session metadata");
  }

  return {
    userId,
    credits,
    email,
  };
}
