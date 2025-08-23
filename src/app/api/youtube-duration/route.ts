import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get('videoId');

    if (!videoId) {
      return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ error: 'YouTube API key not configured' }, { status: 500 });
    }

    const youtubeUrl = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${apiKey}`;

    const response = await fetch(youtubeUrl);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`YouTube API returned ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const duration = data.items[0].contentDetails.duration;

    // ISO 8601 duration formatını saniyeye çevir (PT1M30S -> 90)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) {
      return NextResponse.json({ error: 'Invalid duration format' }, { status: 500 });
    }

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    const formatted = `${hours > 0 ? hours + ':' : ''}${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    return NextResponse.json({ 
      duration: totalSeconds,
      formatted: formatted
    });

  } catch (error) {
    
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch video duration' 
    }, { status: 500 });
  }
} 