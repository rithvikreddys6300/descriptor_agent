import { NextRequest } from 'next/server';
import CreditsService from '@/lib/credits';

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get('userId');
    
    if (!userId) {
      return new Response('Missing userId', { status: 400 });
    }

    const userCredits = await CreditsService.getUserCredits(userId);
    return Response.json(userCredits);
  } catch (error) {
    console.error('Error fetching credits:', error);
    return new Response('Internal server error', { status: 500 });
  }
}

export const runtime = 'edge';
