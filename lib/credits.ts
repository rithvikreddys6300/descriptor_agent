/**
 * Credits System - Manages user credits for API usage
 */

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number; // in cents
  priceId: string; // Stripe Price ID
  popular?: boolean;
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: "starter",
    name: "Starter",
    credits: 10,
    price: 500, // $5.00
    priceId: process.env.STRIPE_PRICE_STARTER || "",
  },
  {
    id: "basic",
    name: "Basic",
    credits: 50,
    price: 2000, // $20.00
    priceId: process.env.STRIPE_PRICE_BASIC || "",
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    credits: 100,
    price: 3500, // $35.00
    priceId: process.env.STRIPE_PRICE_PRO || "",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    credits: 500,
    price: 15000, // $150.00
    priceId: process.env.STRIPE_PRICE_ENTERPRISE || "",
  },
];

export const CREDIT_COSTS = {
  "11b-short": 1,
  "11b-medium": 2,
  "11b-long": 3,
  "90b-short": 2,
  "90b-medium": 4,
  "90b-long": 6,
};

/**
 * Calculate credit cost based on model and length
 */
export function calculateCreditCost(
  model: string,
  length: string
): number {
  const key = `${model}-${length}` as keyof typeof CREDIT_COSTS;
  return CREDIT_COSTS[key] || 1;
}

/**
 * Format price from cents to dollars
 */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
