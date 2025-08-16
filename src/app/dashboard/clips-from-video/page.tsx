"use client";

import { FileVideo, CaseSensitive, Share } from "lucide-react";
import { useEffect, useState, useRef, useMemo } from "react";
import Stepper from "@/components/Stepper";
import { Step } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useFont, useLoading, useStep, useVideo, useAuth } from "@/lib/store";
import ChooseFont from "@/components/ChooseFont";
import Loading from "@/components/Loading";
import ChooseClips from "@/components/ChooseClips";
import { uploadVideo } from "@/lib/client-functions";
import api from "@/lib/axios";
import UploadClip from "@/components/UploadClip";
import { toast } from "sonner";
import Coins from "@/components/Coins";
import { io } from "socket.io-client";
import VideoTimeRange from "@/components/VideoTimeRange";
import { useRouter } from 'next/navigation'

interface Clip {
  videoUrl: string;
  description: string;
  duration: number;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: <FileVideo size={20} />,
  },
  {
    number: 2,
    title: "Choose Font",
    icon: <CaseSensitive size={20} />,
  },
  {
    number: 3,
    title: "Share & Download",
    icon: <Share size={18} />,
  },
];

const getYoutubeVideoDuration = async (url: string): Promise<number> => {
  try {
    console.log('Getting YouTube duration for URL:', url);
    
    // URL'den video ID'sini çıkar
    const extractVideoId = (url: string): string | null => {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/v\/([a-zA-Z0-9_-]{11})/
      ];

      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          return match[1];
        }
      }
      return null;
    };

    const videoId = extractVideoId(url);
    console.log('Extracted video ID:', videoId);
    
    if (!videoId) {
      console.log('Could not extract video ID from URL');
      return 0;
    }

    // Backend API'yi kullanarak duration al
    const response = await fetch(`/api/youtube-duration?videoId=${videoId}`);
    console.log('YouTube duration API response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('YouTube duration API error:', errorData);
      return 0;
    }

    const data = await response.json();
    console.log('YouTube duration API response:', data);
    
    return data.duration || 0;
  } catch (error) {
    console.error('Error getting YouTube video duration:', error);
    return 0;
  }
}

export default function VideoToClip() {
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
  const router = useRouter();
  const [clips, setClips] = useState<Clip[]>([]);
  const video = useVideo((state) => state.videoFile);
  const youtubeVideoUrl = useVideo((state) => state.youtubeVideoUrl);
  const clearVideo = useVideo((state) => state.clearVideo);
  const setVideoUrl = useVideo((state) => state.setVideoUrl);
  const setYoutubeVideoUrl = useVideo((state) => state.setYoutubeVideoUrl);
  const isUploading = useLoading((state) => state.loading);
  const progress = useLoading((state) => state.progress);
  const status = useLoading((state) => state.status);
  const setProgress = useLoading((state) => state.setProgress);
  const setStatus = useLoading((state) => state.setStatus);
  const { user } = useAuth();

  const [videoDuration, setVideoDuration] = useState(0);
  const videoUrl = useVideo((state) => state.videoUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeRange = useVideo((state) => state.videoDuration);

  // Kredi hesaplama
  const requiredCredits = useMemo(() => {
    if (!timeRange) return 5; // Minimum kredi

    // Seçili zaman aralığını dakikaya çevir ve yukarı yuvarla
    const durationInMinutes = Math.ceil(
      (timeRange.endTime - timeRange.startTime) / 60
    );

    // Minimum 5 kredi, sonra her dakika için 1.72 kredi
    return Math.max(5, durationInMinutes * 1.72);
  }, [timeRange]);

  useEffect(() => {
    resetStep();
    clearVideo();
    setVideoUrl(null);
    setYoutubeVideoUrl(null);
  }, []);


  useEffect(() => {
    console.log('YouTube URL effect triggered:', youtubeVideoUrl);
    if (youtubeVideoUrl) {
      getYoutubeVideoDuration(youtubeVideoUrl).then((duration) => {
        console.log('Setting video duration from YouTube:', duration);
        setVideoDuration(duration);
      });
    } else {
      console.log('No YouTube URL, resetting duration');
      setVideoDuration(0);
    }
  }, [youtubeVideoUrl]);

  // Frontend tarafında kullanım
  async function videoToClips(file: File | string | null) {
    if (!file) return;

    try {
      setLoading(true);
      setProgress(0);
      setStatus("Starting process...");
      let videoUrl: string;

      // Eğer file bir File objesi ise, yükle ve URL al
      if (file instanceof File) {
        const { url } = await uploadVideo(file, "temp");
        videoUrl = url;
      } else {
        // Eğer file bir string ise (YouTube URL), direkt kullan
        videoUrl = file;
      }

      const currentFontSettings = {
        fontFamily: useFont.getState().fontFamily,
        isBold: useFont.getState().isBold,
        textPlacement: useFont.getState().textPlacement,
        textOutline: useFont.getState().textOutline,
        textShadow: useFont.getState().textShadow,
        textGlow: useFont.getState().textGlow,
        highlights: useFont.getState().highlights,
        isUppercase: useFont.getState().isUppercase,
        isLowercase: useFont.getState().isLowercase,
        dynamicHighlights: useFont.getState().dynamicHighlights,
        textScale: useFont.getState().textScale,
        oneWord: useFont.getState().oneWord,
        noCaptions: useFont.getState().noCaptions,
        fontSize: useFont.getState().fontSize,
        textColor: useFont.getState().textColor,
        outlineColor: useFont.getState().outlineColor,
        shadowColor: useFont.getState().shadowColor,
        glowColor: useFont.getState().glowColor,
        highlightColor: useFont.getState().highlightColor, 
      };

      const videoDurationData = {
        totalDuration: videoDuration,
        timeRange: useVideo.getState().videoDuration
      };
      console.log("videoDurationData", videoDurationData);
      const socket = io(process.env.NEXT_PUBLIC_API_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling']
      });
        
        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
        });
      // Önce video analizi yap ve sahne değişimlerini al
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/clips-from-video`,
        {
          videoUrl,
          fontSettings: currentFontSettings,
          videoDuration: videoDurationData
        }
      );
      
      const { processId } = response.data;
      
      if (!processId) {
        throw new Error("No process ID returned from API");
      }
      
      socket.on(`progress-${processId}`, (data) => {
        
        if (data && typeof data.progress === 'number') {
          setProgress(data.progress);
        }
        
        if (data && data.status) {
          setStatus(data.status);
        }
        
        if (data.progress === 100 && data.clips) {
          setClips(data.clips);
          setLoading(false);
          nextStep();
          socket.disconnect();
        }
        
        if (data.error) {
          setLoading(false);
          toast(data.error || "An error occurred during processing");
          socket.disconnect();
        }
      });
      
      return response.data.clips;
    } catch (error) {
      console.error("Upload error:", error);
      toast("An error occurred while processing your video.");
      throw error;
    }
  }

  const handleNextStep = async () => {
    if (currentStep === 2) {
      const videoSource = video || youtubeVideoUrl;

      if (videoSource) {
        // Credit kontrolü
        if (!user || user.credits < requiredCredits) {
          toast.error("Insufficient credits! You can upgrade your plan from the pricing page.");
          return;
        }
        await videoToClips(videoSource);
      }
    } else {
      nextStep();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === 1) {
      router.push('/dashboard');
    } else {
      prevStep();
    }
  };

  return (
    <div className="w-full px-4 min-h-[calc(100vh-70px)]">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      {loading ? (
        <Loading progress={progress} status={status} />
      ) : (
        <div className="mt-4 w-full">
          <div className="flex flex-col justify-center w-full">
            {currentStep === 1 && (
              <>
                <UploadClip maxGB={2048} maxDuration={3600} />
                {(videoUrl || youtubeVideoUrl) && (
                  <>
                    {videoUrl && (
                      <video 
                        ref={videoRef} 
                        src={videoUrl} 
                        className="hidden" 
                        onLoadedMetadata={() => {
                          const duration = videoRef.current?.duration || 0;
                          setVideoDuration(duration);
                        }}
                      />
                    )}
                    <VideoTimeRange
                      videoDuration={videoDuration}
                    />
                  </>
                )}
              </>
            )}

            {currentStep === 2 && <ChooseFont />}

            {currentStep === 3 && <ChooseClips clips={clips} />}

            <div
              className={`flex items-center justify-between mx-auto gap-4 w-full max-w-7xl border bg-sidebar p-4 rounded-lg mb-4`}
            >
              <Button
                variant="outline"
                onClick={handlePreviousStep}
                disabled={isUploading}
                className="w-40 h-11"
              >
                Back
              </Button>
              {currentStep < 3 && (
                <Button
                  className="ml-auto w-40 h-11"  
                  onClick={handleNextStep}
                  disabled={currentStep === 1 && !video && !youtubeVideoUrl}
                >
                  {currentStep === 2 ? (
                    <span className="flex items-center gap-4">
                      Generate <span className='flex items-center gap-1'><Coins size={20} />{Math.ceil(requiredCredits)}</span>
                    </span>
                  ) : (
                    "Next"
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
