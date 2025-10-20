import Stripe from 'stripe';
import { NextRequest } from 'next/server';
import CreditsService from '@/lib/credits';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return new Response('Missing stripe signature', { status: 400 });
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      
      const { userId, credits } = paymentIntent.metadata;
      
      if (userId && credits) {
        await CreditsService.addCredits(
          userId,
          parseInt(credits),
          paymentIntent.id
        );
        
        console.log(`Added ${credits} credits to user ${userId}`);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response('Webhook error', { status: 400 });
  }
}

export const runtime = 'edge';
