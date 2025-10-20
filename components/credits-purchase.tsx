"use client";

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { CREDIT_PACKAGES, CreditPackage } from '@/types/credits';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import Spinner from '@/components/spinner';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface CreditsPurchaseProps {
  userId: string;
  onPurchaseComplete?: () => void;
}

export default function CreditsPurchase({ userId, onPurchaseComplete }: CreditsPurchaseProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handlePurchase = async (packageData: CreditPackage) => {
    setLoading(packageData.id);

    try {
      // Create payment intent
      const response = await fetch('/api/payment/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageId: packageData.id,
          userId,
        }),
      });

      const { clientSecret } = await response.json();

      // Redirect to Stripe checkout
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe failed to load');

      const { error } = await stripe.confirmCardPayment(clientSecret);

      if (error) {
        console.error('Payment failed:', error);
        alert('Payment failed. Please try again.');
      } else {
        console.log('Payment succeeded!');
        onPurchaseComplete?.();
      }
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-center md:col-span-3 mb-8">
        Choose Your Credit Package
      </h2>
      
      {CREDIT_PACKAGES.map((pkg) => (
        <Card 
          key={pkg.id} 
          className={`relative p-6 ${pkg.popular ? 'ring-2 ring-blue-500' : ''}`}
        >
          {pkg.popular && (
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500">
              Most Popular
            </Badge>
          )}
          
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">{pkg.name}</h3>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              ${(pkg.price / 100).toFixed(2)}
            </div>
            <div className="text-gray-600 mb-4">
              {pkg.credits} Credits
            </div>
            <p className="text-sm text-gray-500 mb-6 h-12">
              {pkg.description}
            </p>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">{pkg.credits} product descriptions</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">Multiple language support</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">AI-powered content</span>
              </div>
            </div>
            
            <Button
              onClick={() => handlePurchase(pkg)}
              disabled={loading === pkg.id}
              className="w-full relative"
              variant={pkg.popular ? "default" : "outline"}
            >
              {loading === pkg.id ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "Purchase Credits"
              )}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
