import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

interface WhisperWordResponse {
    task: string;
    language: string;
    duration: number;
    words: Array<{
      word: string;
      start: number;
      end: number;
    }>;
  }
  
  interface Caption {
    startTime: number;
    endTime: number;
    text: string;
  }
  
  const createCaptions = (words: WhisperWordResponse['words']): Caption[] => {
    return words.map(word => ({
      startTime: word.start,
      endTime: word.end,
      text: word.word.trim()
    }));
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
        timestamp_granularities: ["word"]
      });
  
      const captions = createCaptions((transcription as unknown as WhisperWordResponse).words);
      
      return NextResponse.json({ captions });
  
    } catch (error) {
      console.error('Error generating captions:', error);
      return NextResponse.json(
        { error: 'Failed to generate captions' },
        { status: 500 }
      );
    }
  }