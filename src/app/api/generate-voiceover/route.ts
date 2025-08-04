import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text, voiceId, userToken } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    if (!voiceId || typeof voiceId !== 'string') {
      return NextResponse.json({ error: 'Voice ID is required' }, { status: 400 });
    }

    if (!userToken || typeof userToken !== 'string') {
      return NextResponse.json({ error: 'User token is required' }, { status: 400 });
    }

    if (text.length > 2000) {
      return NextResponse.json({ error: 'Text too long (max 2000 characters)' }, { status: 400 });
    }

    // Calculate required credits based on text length
    const requiredCredits = Math.ceil(text.length * 0.005); // 0.005 credits per character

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
    
    // Convert to base64 for easy transfer
    const audioBase64 = Buffer.from(audioBuffer).toString('base64');
    const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

    return NextResponse.json({
      success: true,
      audioUrl: audioUrl,
      processId: `voice_${Date.now()}`,
      creditsUsed: requiredCredits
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