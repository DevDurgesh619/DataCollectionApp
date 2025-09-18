import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { submissionId: string } }
) {
  try {
    const { submissionId } = params;
    const body = await request.json();
    const { groundTruthScores } = body;

    if (!groundTruthScores) {
      return NextResponse.json({ message: "Missing groundTruthScores." }, { status: 400 });
    }

    const updatedSubmission = await prisma.userSubmission.update({
      where: { id: submissionId },
      data: {
        groundTruthScores: groundTruthScores,
        status: 'COMPLETED',
      },
    });

    return NextResponse.json(updatedSubmission);
  } catch (error) {
    console.error("Error updating submission:", error);
    return NextResponse.json({ message: "An error occurred." }, { status: 500 });
  }
}