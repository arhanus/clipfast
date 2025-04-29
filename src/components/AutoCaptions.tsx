"use client"
import { useEffect, useState } from "react";
import { useFont, useLoading, useStep, useVideo } from "@/lib/store";
import Stepper from "./Stepper";
import UploadClip from "./UploadClip";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step } from "@/lib/types";
import { Button } from "./ui/button";
import { CaseSensitive, FileVideo, Loader2, Share } from "lucide-react";
import Loading from "./Loading";
import axios from "axios";
import { uploadVideo } from "@/lib/client-functions";
import { toast } from "@/hooks/use-toast";
import Coins from "./Coins";
import { io } from "socket.io-client";

const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: <FileVideo size={20} />
  },
  {
    number: 2,
    title: "Choose Font",
    icon: <CaseSensitive size={20} />
  },
  {
    number: 3,
    title: "Share & Download",
    icon: <Share size={18} />
  },
];

export default function AutoCaptions() {
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const resetStep = useStep((state) => state.reset);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const video = useVideo((state) => state.videoFile);
  const youtubeVideoUrl = useVideo((state) => state.youtubeVideoUrl);
  const clearVideo = useVideo((state) => state.clearVideo);
  const setVideoUrl = useVideo((state) => state.setVideoUrl);
  const setYoutubeVideoUrl = useVideo((state) => state.setYoutubeVideoUrl);
  const setProgress = useLoading((state) => state.setProgress);
  const setStatus = useLoading((state) => state.setStatus);
  const progress = useLoading((state) => state.progress);
  const status = useLoading((state) => state.status);

  useEffect(() => {
    setOutputVideo(null);
    resetStep();
    clearVideo();
    setVideoUrl(null);
    setYoutubeVideoUrl(null);
  }, []);


  const handleGenerateVideo = async () => {
    if (!video && !youtubeVideoUrl) return;
    setStatus("Starting process...");
    setProgress(0);
    setLoading(true);
    try {
      const socket = io(process.env.NEXT_PUBLIC_API_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling']
      });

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

      let url;
      
      if (video) {
        const uploadResult = await uploadVideo(video, 'temp');
        url = uploadResult.url;
      } else if (youtubeVideoUrl) {
        url = youtubeVideoUrl;
      }
      
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auto-captions`, {
        videoUrl: url,
        fontSettings: currentFontSettings,
      },
      {
        withCredentials: true
      });

      const { processId } = response.data;
          
      socket.on(`progress-${processId}`, (data) => {
        console.log(`Received progress for ${processId}:`, data);
        
        if (data && typeof data.progress === 'number') {
          setProgress(data.progress);
        }
        
        if (data && data.status) {
          setStatus(data.status);
        }
        
        if (data && data.progress === 100 && data.videoUrl) {
          console.log("Process completed, video URL:", data.videoUrl);
          setOutputVideo(data.videoUrl);
          setLoading(false);
          nextStep();
          socket.disconnect();
        }
        
        if (data && data.status === 'error') {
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
      
      // API yanıtında videoUrl varsa (senkron işlem durumunda)
      if (response.data.videoUrl) {
        console.log("Video URL from API response:", response.data.videoUrl);
        setOutputVideo(response.data.videoUrl);
        setLoading(false);
        nextStep();
        socket.disconnect();
      }
    } catch (error) {
      console.error('Error generating video:', error);
      toast({
        title: "Error",
        description: "An error occurred while processing your video.",
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-4 min-h-[calc(100vh-70px)]">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading ? (
        <Loading progress={progress} status={status} />
      ) : (
        <div className="mt-8">
          {currentStep === 1 && <UploadClip maxGB={1024} maxDuration={180} />}
          {currentStep === 2 && <ChooseFont />}
          {currentStep === 3 && <OutputVideo outputVideo={outputVideo} />}

          <div className="flex justify-between mt-10 w-full max-w-7xl mx-auto">
            {currentStep > 1 && (
              <Button onClick={prevStep} variant="outline" className="w-40">
                Back
              </Button>
            )}
            
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={nextStep}
                disabled={currentStep === 1 && !video && !youtubeVideoUrl}
                className="ml-auto w-40"
              >
                Next
              </Button>
            ) : currentStep === 2 ? (
              <Button
                onClick={handleGenerateVideo}
                disabled={loading || (!video && !youtubeVideoUrl)}
                className="ml-auto w-40"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />15</span>
                  </span>
                )}
              </Button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}