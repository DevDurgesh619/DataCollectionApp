import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const pendingSubmissions = await prisma.userSubmission.findMany({
      where: { status: 'PENDING_REVIEW' },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(pendingSubmissions);
  } catch (error) {
    console.error("Error fetching pending reviews:", error);
    return NextResponse.json({ message: "An error occurred." }, { status: 500 });
  }
}