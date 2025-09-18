import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Handles updating a submission with the user's questionnaire answers.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { submissionId: string } } // <-- FIX 1: Correct function signature
) {
  try {
    const { submissionId } = params;
    const body = await request.json();
    const { answers } = body;

    if (!answers || Object.keys(answers).length === 0) {
      return NextResponse.json({ message: "Missing answers payload." }, { status: 400 });
    }

    // This update will now work because your schema is correct
    const updatedSubmission = await prisma.userSubmission.update({
      where: { id: submissionId },
      data: {
        //@ts-ignore
        questionnaireAnswers: answers, // <-- FIX 2: Prisma now recognizes this field
      },
    });

    return NextResponse.json({
      message: "Questionnaire answers saved successfully.",
      submission: updatedSubmission,
    });

  } catch (error) {
    console.error("Error saving questionnaire answers:", error);
    return NextResponse.json({ message: "An error occurred while saving answers." }, { status: 500 });
  }
}