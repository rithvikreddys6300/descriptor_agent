import Stripe from 'stripe';
import { NextRequest } from 'next/server';
import { CREDIT_PACKAGES, CreditPackage } from '@/types/credits';
import CreditsService from '@/lib/credits';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export async function POST(req: NextRequest) {
  try {
    const { packageId, userId } = await req.json();

    if (!packageId || !userId) {
      return new Response('Missing required fields', { status: 400 });
    }

    const selectedPackage = CREDIT_PACKAGES.find(pkg => pkg.id === packageId);
    if (!selectedPackage) {
      return new Response('Invalid package', { status: 400 });
    }

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: selectedPackage.price,
      currency: 'usd',
      metadata: {
        packageId,
        userId,
        credits: selectedPackage.credits.toString(),
      },
      description: `${selectedPackage.name} - ${selectedPackage.credits} credits`,
    });

    return Response.json({
      clientSecret: paymentIntent.client_secret,
      packageDetails: selectedPackage,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return new Response('Internal server error', { status: 500 });
  }
}

export const runtime = 'edge';
