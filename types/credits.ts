export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number; // in cents
  description: string;
  popular?: boolean;
}

export interface UserCredits {
  userId: string;
  credits: number;
  totalCreditsUsed: number;
  lastUpdated: Date;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  type: 'purchase' | 'usage';
  amount: number;
  description: string;
  timestamp: Date;
  stripePaymentIntentId?: string;
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 10,
    price: 999, // $9.99
    description: 'Perfect for small businesses getting started',
  },
  {
    id: 'professional',
    name: 'Professional Pack',
    credits: 50,
    price: 3999, // $39.99
    description: 'Great for regular content creation',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 150,
    price: 9999, // $99.99
    description: 'Best value for large-scale operations',
  },
];

export const COST_PER_DESCRIPTION = 1; // 1 credit per description generated
