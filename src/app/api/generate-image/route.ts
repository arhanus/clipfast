import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import admin from 'firebase-admin';
import OpenAI from 'openai';
import jwt from 'jsonwebtoken';

// Initialize Firebase Admin if not already done
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}'))
  });
}

interface DecodedToken {
  uid: string;
  email: string;
  emailVerified: boolean;
  credits: number;
  plan: {
    planType: string;
    planLookupKey: string;
  };
  [key: string]: unknown;
}

async function verifyToken(token: string): Promise<DecodedToken> {
  try {
    console.log('Attempting to verify token:', token.substring(0, 50) + '...');
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    console.log('JWT_SECRET length:', process.env.JWT_SECRET?.length);

    // JWT ile token'ı verify et
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;
    console.log('Token successfully decoded:', {
      uid: decoded.uid,
      email: decoded.email,
      // Diğer hassas bilgileri loglamıyoruz
    });
    
    // Firebase'den kullanıcı bilgilerini çek
    const userDoc = await admin.firestore()
      .collection('users')
      .doc(decoded.uid)
      .get();
    
    if (!userDoc.exists) {
      throw new Error('User not found');
    }
    
    const userData = userDoc.data();
    
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: decoded.emailVerified || false,
      credits: typeof userData?.credits === 'number' ? userData.credits : 0,
      plan: userData?.plan || { planType: 'free', planLookupKey: 'free_plan' }
    };
  } catch (error) {
    console.error('Auth error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    throw new Error('Invalid token');
  }
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function generateImage(prompt: string, openai: OpenAI): Promise<string> {
  try {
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
    return imageUrl;
  } catch (error: unknown) {
    // Check if error is an OpenAI API error
    const isContentFilterError = 
      (error instanceof Error && error.message?.includes('content_policy_violation')) ||
      (typeof error === 'object' && error !== null && 'response' in error && 
       typeof (error as { response: { status: number } }).response?.status === 'number' && 
       (error as { response: { status: number } }).response.status === 400);

    if (isContentFilterError) {
      // Try to fix the prompt with ChatGPT
      const chatResponse = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that modifies image generation prompts to make them safe and compliant with content policies while maintaining the original intent. Remove any potentially inappropriate, violent, or adult content. Focus on making the prompt more descriptive and artistic."
          },
          {
            role: "user",
            content: `This image generation prompt was rejected by content filters. Please modify it to be safe and compliant while keeping the main idea: "${prompt}"`
          }
        ]
      });

      const modifiedPrompt = chatResponse.choices[0]?.message?.content;
      if (!modifiedPrompt) {
        throw new Error('Failed to modify prompt');
      }

      console.log('Original prompt:', prompt);
      console.log('Modified prompt:', modifiedPrompt);

      // Try again with the modified prompt
      return await generateImage(modifiedPrompt, openai);
    }
    throw error;
  }
}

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
    const requiredCredits = 10;

    // Get token from Authorization header or cookies
    const cookieStore = await cookies();
    const authHeader = request.headers.get('authorization');
    let token: string | null = null;
    
    // First check Authorization header
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
      console.log('Token from Authorization header found');
    } else {
      // Fallback to cookie
      token = cookieStore.get('token')?.value || null;
      console.log('Token from cookie:', token ? 'Token exists' : 'No token found');
    }

    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Verify token and get user data
    const user = await verifyToken(token);
    console.log('User verified:', { uid: user.uid, credits: user.credits });

    // Check if user has enough credits
    if (user.credits < requiredCredits) {
      return NextResponse.json({ 
        error: 'Insufficient credits',
        required: requiredCredits,
        available: user.credits
      }, { status: 400 });
    }

    // Update user credits
    const userRef = admin.firestore().collection('users').doc(user.uid);
    await userRef.update({
      credits: user.credits - requiredCredits,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Generate image with fallback
    const imageUrl = await generateImage(prompt, openai);

    // Return the image URL
    return NextResponse.json({
      success: true,
      imageUrl: imageUrl,
      processId: `img_${Date.now()}`,
      creditsUsed: requiredCredits,
      remainingCredits: user.credits - requiredCredits
    });

  } catch (error: Error | unknown) {
    console.error('Error generating image:', error);
    
    if (error instanceof Error) {
      if (error.message === 'Invalid token') {
        return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
      }
      
      if (error.message.includes('content_policy_violation')) {
        return NextResponse.json({ 
          error: 'Content policy violation. Please modify your prompt and try again.' 
        }, { status: 400 });
      }
    }

    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to generate image' 
    }, { status: 500 });
  }
} 