import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import admin from 'firebase-admin';
import OpenAI from 'openai';

// Initialize Firebase Admin if not already done
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

interface DecodedToken {
  uid: string;
  [key: string]: unknown;
}

async function updateCredits(user: DecodedToken, amount: number) {
  try {
    if (!user || !user.uid) {
      return {
        success: false,
        error: "User not authenticated"
      };
    }

    const userRef = admin.firestore().collection('users').doc(user.uid);
    const doc = await userRef.get();

    if (!doc.exists) {
      return {
        success: false,
        error: "User not found"
      };
    }

    const userData = doc.data();
    const currentCredits = userData?.credits || 0;
    const newCredits = currentCredits - amount;
    if (newCredits < 0) {
      return {
        success: false,
        error: "Insufficient credits"
      };
    }

    await userRef.update({
      credits: newCredits,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      success: true,
      credits: newCredits
    };

  } catch (error) {
    console.error('Error updating credits:', error);
    return {
      success: false,
      error: "Failed to update credits"
    };
  }
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (prompt.length > 1000) {
      return NextResponse.json({ error: 'Prompt too long' }, { status: 400 });
    }

    // Fixed credits for AI image generation
    const requiredCredits = 15;

    // Get user token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    let decodedToken: DecodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (authError) {
      console.error('Token verification error:', authError);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Check and deduct credits
    const creditResult = await updateCredits(decodedToken, requiredCredits);
    if (!creditResult.success) {
      return NextResponse.json({ error: creditResult.error }, { status: 400 });
    }

    // Generate image with DALL-E 3
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1792", // 9:16 aspect ratio for vertical videos
      quality: "standard",
      response_format: "url"
    });

    const imageUrl = response.data[0]?.url;

    if (!imageUrl) {
      throw new Error('No image URL received from OpenAI');
    }

    // Return the image URL
    return NextResponse.json({
      success: true,
      imageUrl: imageUrl,
      processId: `img_${Date.now()}`, // For compatibility with existing frontend code
      creditsUsed: requiredCredits,
      remainingCredits: creditResult.credits
    });

  } catch (error: Error | unknown) {
    console.error('Error generating image:', error);
    
    // Handle specific OpenAI errors
    if (error instanceof Error && error.message.includes('content_policy_violation')) {
      return NextResponse.json({ 
        error: 'Content policy violation. Please modify your prompt and try again.' 
      }, { status: 400 });
    }

    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to generate image' 
    }, { status: 500 });
  }
} 