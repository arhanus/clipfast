import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get('videoId');

    console.log('YouTube Duration API called with videoId:', videoId);

    if (!videoId) {
      console.log('No video ID provided');
      return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    console.log('YouTube API key exists:', !!apiKey);
    console.log('YouTube API key length:', apiKey?.length);
    
    if (!apiKey) {
      console.log('YouTube API key not configured');
      return NextResponse.json({ error: 'YouTube API key not configured' }, { status: 500 });
    }

    const youtubeUrl = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${apiKey}`;
    console.log('Making request to YouTube API...');

    const response = await fetch(youtubeUrl);

    console.log('YouTube API response status:', response.status);
    console.log('YouTube API response ok:', response.ok);

    if (!response.ok) {
      const errorText = await response.text();
      console.log('YouTube API error response:', errorText);
      throw new Error(`YouTube API returned ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    console.log('YouTube API response data:', JSON.stringify(data, null, 2));

    if (!data.items || data.items.length === 0) {
      console.log('No video found for ID:', videoId);
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const duration = data.items[0].contentDetails.duration;
    console.log('Raw duration from YouTube:', duration);

    // ISO 8601 duration formatını saniyeye çevir (PT1M30S -> 90)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) {
      console.log('Invalid duration format:', duration);
      return NextResponse.json({ error: 'Invalid duration format' }, { status: 500 });
    }

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    console.log('Calculated total seconds:', totalSeconds);

    const formatted = `${hours > 0 ? hours + ':' : ''}${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    console.log('Formatted duration:', formatted);

    return NextResponse.json({ 
      duration: totalSeconds,
      formatted: formatted
    });

  } catch (error) {
    console.error('Error in YouTube duration API:', error);
    console.error('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch video duration' 
    }, { status: 500 });
  }
} 