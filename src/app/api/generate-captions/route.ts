// app/api/generate-captions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Define the response type from Whisper API
interface WhisperResponse {
  task: string;
  language: string;
  duration: number;
  segments: Array<{
    id: number;
    seek: number;
    start: number;
    end: number;
    text: string;
    tokens: number[];
    temperature: number;
    avg_logprob: number;
    compression_ratio: number;
    no_speech_prob: number;
  }>;
}

interface Caption {
  startTime: number;
  endTime: number;
  text: string;
}

const createCaptions = (segments: WhisperResponse['segments']): Caption[] => {
  const captions: Caption[] = [];
  
  for (const segment of segments) {
    const words = segment.text.trim().split(/\s+/);
    
    // Her 3 kelimeyi bir caption yap
    for (let i = 0; i < words.length; i += 3) {
      const threeWords = words.slice(i, Math.min(i + 3, words.length));
      const wordCount = threeWords.length;
      
      // Bu 3 kelimenin segment içindeki konumunu hesapla
      const timePerWord = (segment.end - segment.start) / words.length;
      const startOffset = i * timePerWord;
      const endOffset = (i + wordCount) * timePerWord;
      
      captions.push({
        startTime: segment.start + startOffset,
        endTime: segment.start + endOffset,
        text: threeWords.join(' ')
      });
    }
  }
  
  return captions;
};

export async function POST(request: NextRequest) {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["segment"]
    });

    const captions = createCaptions((transcription as unknown as WhisperResponse).segments);
    
    return NextResponse.json({ captions });

  } catch (error) {
    console.error('Error generating captions:', error);
    return NextResponse.json(
      { error: 'Failed to generate captions' },
      { status: 500 }
    );
  }
}