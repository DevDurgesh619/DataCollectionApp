import { NextResponse } from 'next/server';
// Import the actual data array from your questions file
import { QUESTIONS } from '@/lib/questions'; 

export async function GET() {
  // In the future, you could fetch these from a database.
  // For now, we return the QUESTIONS constant, which is an array of objects.
  return NextResponse.json(QUESTIONS);
}