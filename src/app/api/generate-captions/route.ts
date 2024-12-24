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

// Metni kelimelere bölen ve her 3 kelimeyi bir caption yapan yardımcı fonksiyon
const splitIntoThreeWords = (segment: WhisperResponse['segments'][0]) => {
  const words = segment.text.trim().split(/\s+/);
  const captions: Array<{startTime: number; endTime: number; text: string}> = [];
  
  for (let i = 0; i < words.length; i += 3) {
    const threeWords = words.slice(i, i + 3).join(' ');
    const wordCount = Math.min(3, words.length - i);
    const timePerWord = (segment.end - segment.start) / words.length;
    
    captions.push({
      startTime: segment.start + (i * timePerWord),
      endTime: segment.start + ((i + wordCount) * timePerWord),
      text: threeWords
    });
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
      response_format: "verbose_json"
    });

    // Her segmenti 3'er kelimelik captionlara böl
    const allCaptions = (transcription as unknown as WhisperResponse).segments
      .flatMap(segment => splitIntoThreeWords(segment));
    
    return NextResponse.json({ captions: allCaptions });

  } catch (error) {
    console.error('Error generating captions:', error);
    return NextResponse.json(
      { error: 'Failed to generate captions' },
      { status: 500 }
    );
  }
}