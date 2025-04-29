"use client";

import { FileVideo, CaseSensitive, Share } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import Stepper from "@/components/Stepper";
import { Step } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useFont, useLoading, useStep, useVideo } from "@/lib/store";
import ChooseFont from "@/components/ChooseFont";
import Loading from "@/components/Loading";
import ChooseClips from "@/components/ChooseClips";
import { uploadVideo } from "@/lib/client-functions";
import axios from "axios";
import UploadClip from "@/components/UploadClip";
import { toast } from "@/hooks/use-toast";
import Coins from "@/components/Coins";
import { io } from "socket.io-client";
import VideoTimeRange from "@/components/VideoTimeRange";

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

const getYoutubeVideoDuration = async (url: string) => {
  try {
    let videoId;
    
    // Normal video URL'den ID çıkarma
    if (url.includes('v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } 
    // Shorts URL'den ID çıkarma
    else if (url.includes('/shorts/')) {
      videoId = url.split('/shorts/')[1]?.split('?')[0];
    }

    if (!videoId) return 0;

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${process.env.NEXT_PUBLIC_YOUTUBE_API_KEY}`
    );
    const data = await response.json();
    
    // YouTube API'den gelen ISO 8601 formatındaki süreyi saniyeye çevirme
    const duration = data.items[0]?.contentDetails.duration;
    if (!duration) return 0;

    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    return hours * 3600 + minutes * 60 + seconds;
  } catch (error) {
    console.error('Error fetching YouTube video duration:', error);
    return 0;
  }
};

export default function VideoToClip() {
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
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

  const [videoDuration, setVideoDuration] = useState(0);
  const videoUrl = useVideo((state) => state.videoUrl);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    resetStep();
    clearVideo();
    setVideoUrl(null);
    setYoutubeVideoUrl(null);
  }, []);


  useEffect(() => {
    if (youtubeVideoUrl) {
      getYoutubeVideoDuration(youtubeVideoUrl).then(setVideoDuration);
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

      const videoDuration = useVideo.getState().videoDuration;

      console.log("Connecting to Socket.IO server...");
        const socket = io(process.env.NEXT_PUBLIC_API_URL, {
          withCredentials: true,
          transports: ['websocket', 'polling']
        });

        socket.on('connect', () => {
          console.log('Socket connected:', socket.id);
        });
        
        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
        });
      // Önce video analizi yap ve sahne değişimlerini al
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/video-to-clips`,
        {
          videoUrl,
          fontSettings: currentFontSettings,
          videoDuration: videoDuration
        },
        { withCredentials: true }
      );
      
      console.log("API response:", response.data);
      const { processId } = response.data;
      
      if (!processId) {
        throw new Error("No process ID returned from API");
      }
      
      console.log("Listening for progress events on:", `progress-${processId}`);
      

      console.log(response.data);

      socket.on(`progress-${processId}`, (data) => {
        console.log(`Received progress for ${processId}:`, data);
        
        if (data && typeof data.progress === 'number') {
          setProgress(data.progress);
        }
        
        if (data && data.status) {
          setStatus(data.status);
        }
        
        if (data.progress === 100 && data.clips) {
          console.log("Process completed, video URL:", data.clips);
          setClips(data.clips);
          setLoading(false);
          nextStep();
          socket.disconnect();
        }
        
        if (data.status === 'Error') {
          console.error("Process error:", data.error);
          setLoading(false);
          toast({
            title: "Error",
            description: data.error || "An error occurred during processing",
            variant: "destructive"
          });
          socket.disconnect();
        }
      });
      
      return response.data.clips;
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Error",
        description: "An error occurred while processing your video.",
        variant: "destructive",
      });
      throw error;
    }
  }

  const handleNextStep = async () => {
    if (currentStep === 2) {
      const videoSource = video || youtubeVideoUrl;

      if (videoSource) {
        await videoToClips(videoSource);
      }
    }else{
      nextStep();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === 3) {
    
    } else {
      prevStep();
    }
  };

  return (
    <div className="w-full p-4 min-h-[calc(100vh-70px)]">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      {loading ? (
        <Loading progress={progress} status={status} />
      ) : (
        <div className="mt-8 w-full">
          <div className="flex flex-col justify-center w-full">
            {currentStep === 1 && (
              <>
                <UploadClip maxGB={4096} maxDuration={7200} />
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
              className={`flex items-center justify-between mx-auto mt-10 gap-4 w-full max-w-7xl`}
            >
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={handlePreviousStep}
                  disabled={isUploading}
                  className="w-40"
                >
                  Back
                </Button>
              )}
              {currentStep < 3 && (
                <Button
                  className="ml-auto w-40"  
                  onClick={handleNextStep}
                  disabled={currentStep === 1 && !video && !youtubeVideoUrl}
                >
                  {currentStep === 2 ? (
                    <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />15</span>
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
