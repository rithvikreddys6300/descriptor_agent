"use client";

import { useState } from 'react';
import CreditsPurchase from '@/components/credits-purchase';
import CreditsDisplay from '@/components/credits-display';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// This would normally come from authentication
const DEMO_USER_ID = 'demo-user-123';

export default function CreditsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handlePurchaseComplete = () => {
    // Refresh credits display
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <Button variant="ghost" className="flex items-center space-x-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Generator</span>
            </Button>
          </Link>
          
          <div key={refreshKey}>
            <CreditsDisplay userId={DEMO_USER_ID} />
          </div>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Purchase Credits
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get more credits to generate unlimited product descriptions across multiple languages.
            Each description generation costs 1 credit.
          </p>
        </div>

        <CreditsPurchase 
          userId={DEMO_USER_ID} 
          onPurchaseComplete={handlePurchaseComplete}
        />

        <div className="mt-16 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            What you get with credits:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="p-4">
              <div className="text-2xl mb-2">🚀</div>
              <h4 className="font-medium mb-2">AI-Powered Descriptions</h4>
              <p className="text-sm text-gray-600">
                High-quality product descriptions generated using advanced Llama 3.2 Vision models
              </p>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">🌍</div>
              <h4 className="font-medium mb-2">Multiple Languages</h4>
              <p className="text-sm text-gray-600">
                Generate descriptions in 9 different languages including English, Spanish, French, and more
              </p>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">⚡</div>
              <h4 className="font-medium mb-2">Instant Generation</h4>
              <p className="text-sm text-gray-600">
                Get your product descriptions in seconds with our fast and reliable AI processing
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
