"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Search, Play, Pause } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";
import api from "@/lib/axios";
import { useVoice } from "@/lib/store";

// Custom voice type that matches the new ElevenLabs API structure
interface CustomVoice {
  voiceId: string;
  name: string;
  previewUrl: string;
  description?: string;
  labels?: {
    accent?: string;
    age?: string;
    gender?: string;
    descriptive?: string;
    language?: string;
  };
  category?: string;
  availableForTiers?: string[];
  isLegacy?: boolean;
  isMixed?: boolean;
  isOwner?: boolean;
}

interface ChooseVoiceProps {
  onVoiceSelect?: (id: string, name: string) => void;
}

export default function ChooseVoice({ onVoiceSelect }: ChooseVoiceProps) {
  const [loading, setLoading] = useState(true);
  const [voices, setVoices] = useState<CustomVoice[]>([]);
  const [search, setSearch] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const voiceId = useVoice((state) => state.voiceId);
  const setVoiceId = useVoice((state) => state.setVoiceId);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Cache voices data
  useEffect(() => {
    const cachedVoices = localStorage.getItem('cached_voices');
    const cachedTimestamp = localStorage.getItem('voices_cache_timestamp');
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 saat

    const fetchAndCacheVoices = async () => {
      try {
        setLoading(true);
        const res = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/get-voices`);
        setVoices(res.data.voices);
        console.log("voices", res.data.voices);
        // Cache the voices and timestamp
        localStorage.setItem("cached_voices", JSON.stringify(res.data.voices));
        localStorage.setItem("voices_cache_timestamp", Date.now().toString());
      } finally {
        setLoading(false);
      }
    };

    if (cachedVoices && cachedTimestamp) {
      const isExpired = Date.now() - parseInt(cachedTimestamp) > CACHE_DURATION;
      
      if (!isExpired) {
        // Use cached data
        setVoices(JSON.parse(cachedVoices));
        setLoading(false);
        return;
      }
    }

    fetchAndCacheVoices();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Add text formatting helper
  const formatText = (text: string) => {
    return text
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Update filtered voices logic
  const filteredVoices = useMemo(() => {
    const searchTerm = search.toLowerCase();
    
    // Filter voices based on search term
    const filtered = voices.filter(voice => 
      voice.name?.toLowerCase().includes(searchTerm) ||
      voice.labels?.accent?.toLowerCase().includes(searchTerm) ||
      voice.description?.toLowerCase().includes(searchTerm) ||
      voice.labels?.gender?.toLowerCase().includes(searchTerm) ||
      voice.labels?.age?.toLowerCase().includes(searchTerm)
    );

    // If no search term, prioritize Mark - ConvoAI, then show last 10 voices, then the rest
    if (!searchTerm.trim()) {
      // Find Mark - ConvoAI voice
      const markVoiceIndex = filtered.findIndex(voice => 
        voice.name?.toLowerCase().includes('mark') && voice.name?.toLowerCase().includes('convoai')
      );
      
      let markVoice = null;
      let remainingFiltered = filtered;
      
      if (markVoiceIndex !== -1) {
        markVoice = filtered[markVoiceIndex];
        remainingFiltered = filtered.filter((_, index) => index !== markVoiceIndex);
      }
      
      const lastTenVoices = remainingFiltered.slice(-10);
      const restOfVoices = remainingFiltered.slice(0, -10);
      
      // Construct final array: Mark voice first, then last 10, then the rest
      const result = [];
      if (markVoice) result.push(markVoice);
      result.push(...lastTenVoices);
      result.push(...restOfVoices);
      
      return result;
    }

    // If there's a search term, return filtered results as is
    return filtered;
  }, [search, voices]);
  console.log('voices', voices);
  // Handle play preview
  const handlePlayPreview = async (e: React.MouseEvent, previewUrl: string | undefined, voiceId: string) => {
    e.stopPropagation();
    if (!previewUrl) return;

    if (audioRef.current) {
      audioRef.current.pause();
      if (playingId === voiceId) {
        setPlayingId(null);
        audioRef.current = null;
        return;
      }
    }

    try {
      const audio = new Audio(previewUrl);
      audio.addEventListener('ended', () => {
        setPlayingId(null);
        audioRef.current = null;
      });
      
      await audio.play();
      audioRef.current = audio;
      setPlayingId(voiceId);
    } catch (error) {
      console.error('Error playing audio:', error);
      setPlayingId(null);
      audioRef.current = null;
    }
  };

  const handleSelect = (voiceId: string, voiceName: string) => {
    setVoiceId(voiceId);
    onVoiceSelect?.(voiceId, voiceName);
  };

  return (
    <div className="w-full mt-4 mx-auto bg-sidebar border rounded-lg p-4">
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <Input
          placeholder="Search name, tag, etc."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-white dark:bg-zinc-800 shadow-sm border dark:border-zinc-700 rounded-lg"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto pr-2">
        {loading ? (
          Array(12).fill(0).map((_, i) => (
            <div key={i} className="flex flex-col p-4 bg-card rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <div className="flex gap-2 mt-auto">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
          ))
        ) : (
          filteredVoices.map((voice) => (
            <div
              key={voice.voiceId}
              className={`flex flex-col p-4 bg-muted border dark:border-zinc-700 rounded-lg transition-colors cursor-pointer ${
                voiceId === voice.voiceId ? 'dark:border-primary/50 border-primary/50 bg-primary/20' : ''
              }`}
              onClick={() => handleSelect(voice.voiceId, voice.name || 'Unnamed Voice')}
            >
              <div className="flex items-center gap-2 mb-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`shrink-0 border dark:border-zinc-700 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 ${voiceId === voice.voiceId ? 'bg-primary/30 border-primary/50 hover:bg-primary/20 dark:bg-primary/20 dark:border-primary/50 dark:hover:bg-primary/30' : ''}`}
                  onClick={(e) => handlePlayPreview(e, voice.previewUrl, voice.voiceId)}
                >
                  {playingId === voice.voiceId ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>

                <span className="font-medium flex-grow">
                  {voice.name?.includes('ConvoAI') ? 
                    voice.name.replace(/\s*-?\s*ConvoAI/i, '') : 
                    voice.name
                  }
                </span>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                {voice.description 
                  ? voice.description.charAt(0).toUpperCase() + voice.description.slice(1)
                  : ''}
              </p>

              <div className="flex flex-wrap gap-1 mt-auto">
                {voice.labels?.accent && (
                  <Badge className="bg-primary/90 hover:bg-primary/80">{formatText(voice.labels.accent)}</Badge>
                )}
                {voice.labels?.age && (
                  <Badge className="bg-indigo-500/90 hover:bg-indigo-500/80">{formatText(voice.labels.age)}</Badge>
                )}
                {voice.labels?.gender && (
                  <Badge className={`${voice.labels.gender === 'male' ? 'bg-blue-500/90 hover:bg-blue-500/80' : 'bg-pink-500/90 hover:bg-pink-500/80'}`}>
                    {formatText(voice.labels.gender)}
                  </Badge>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
