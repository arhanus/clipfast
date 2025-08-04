import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt, userToken } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!userToken || typeof userToken !== 'string') {
      return NextResponse.json({ error: 'User token is required' }, { status: 400 });
    }

    if (prompt.length > 1000) {
      return NextResponse.json({ error: 'Prompt too long' }, { status: 400 });
    }

    // Fixed credits for AI image generation
    const requiredCredits = 15;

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
      processId: `img_${Date.now()}`,
      creditsUsed: requiredCredits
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