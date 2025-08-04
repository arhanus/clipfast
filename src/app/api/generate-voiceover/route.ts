import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import admin from 'firebase-admin';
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

export async function POST(request: NextRequest) {
  try {
    const { text, voiceId } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    if (!voiceId || typeof voiceId !== 'string') {
      return NextResponse.json({ error: 'Voice ID is required' }, { status: 400 });
    }

    if (text.length > 2000) {
      return NextResponse.json({ error: 'Text too long (max 2000 characters)' }, { status: 400 });
    }

    // Calculate required credits based on text length
    const requiredCredits = Math.ceil(text.length * 0.005); // 0.005 credits per character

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

    const elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
    if (!elevenLabsApiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    // Generate voiceover with ElevenLabs
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': elevenLabsApiKey,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
          style: 0.0,
          use_speaker_boost: true
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('ElevenLabs API error:', errorData);
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    // Get the audio data
    const audioBuffer = await response.arrayBuffer();
    
    // Convert to base64 for easy transfer (or save to storage)
    const audioBase64 = Buffer.from(audioBuffer).toString('base64');
    const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

    return NextResponse.json({
      success: true,
      audioUrl: audioUrl,
      processId: `voice_${Date.now()}`, // For compatibility with existing frontend code
      creditsUsed: requiredCredits,
      remainingCredits: user.credits
    });

  } catch (error: Error | unknown) {
    console.error('Error generating voiceover:', error);
    
    // Handle specific ElevenLabs errors
    if (error instanceof Error && error.message.includes('quota')) {
      return NextResponse.json({ 
        error: 'ElevenLabs quota exceeded. Please try again later.' 
      }, { status: 429 });
    }

    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to generate voiceover' 
    }, { status: 500 });
  }
} 