import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';


// A placeholder for the actual Haut AI API call
async function analyzeImageWithHautAI(imageBuffer: Buffer): Promise<any> {
  // In a real application, you would use 'fetch' to send the imageBuffer
  // to the Haut AI endpoint with your API key.
  // For now, we'll return a mock response.
  console.log('Sending image to Haut AI for analysis...');
  // const HAUT_API_KEY = process.env.HAUT_API_KEY;
  // const response = await fetch('https://api.haut.ai/...', {
  //   method: 'POST',
  //   headers: { 'Authorization': `Bearer ${HAUT_API_KEY}` },
  //   body: imageBuffer,
  // });
  // return await response.json();
  
  // Returning a mock acne.json for demonstration
  return { "algorithm_tech_name": "acne", "image_type": "selfie", /* ... rest of acne.json ... */ };
}


export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('photo') as File | null;
    const userId = formData.get('user_id') as string | null;

    if (!file || !userId) {
      return NextResponse.json({ message: "Missing photo or user_id." }, { status: 400 });
    }

    // Convert file to buffer to send to the API
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Call the third-party API
    const analysisResult = await analyzeImageWithHautAI(buffer);

    // Save the submission to the database
    const newSubmission = await prisma.userSubmission.create({
      data: {
        //@ts-ignore
        authorId: userId,
        status: 'PENDING_REVIEW',
        aiScanResponse: analysisResult, // Store the entire rich JSON response
        
      },
    });

    return NextResponse.json(
      { 
        message: "Analysis complete. Submission is pending review.", 
        submissionId: newSubmission.id,
      }, 
      { status: 201 }
    );

  } catch (error) {
    console.error("Error creating submission:", error);
    return NextResponse.json({ message: "An error occurred during submission." }, { status: 500 });
  }
}