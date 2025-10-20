"use client";

import { useState, useEffect } from 'react';
import { UserCredits } from '@/types/credits';

interface CreditsDisplayProps {
  userId: string;
}

export default function CreditsDisplay({ userId }: CreditsDisplayProps) {
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCredits();
  }, [userId]);

  const fetchCredits = async () => {
    try {
      const response = await fetch(`/api/credits?userId=${userId}`);
      const userCredits = await response.json();
      setCredits(userCredits);
    } catch (error) {
      console.error('Error fetching credits:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
        <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
        <span className="text-sm text-gray-600">Loading credits...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-200">
      <span className="text-sm font-medium text-blue-900">Credits:</span>
      <span className="text-lg font-bold text-blue-600">
        {credits?.credits || 0}
      </span>
    </div>
  );
}
