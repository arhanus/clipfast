"use client"
import { useEffect, useState } from "react";
import { useFont, useLoading, useStep, useVideo, useAuth, usePricingDialog } from "@/lib/store";
import Stepper from "./Stepper";
import UploadClip from "./UploadClip";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step } from "@/lib/types";
import { Button } from "./ui/button";
import { CaseSensitive, FileVideo, Loader2, Share } from "lucide-react";
import Loading from "./Loading";
import api from "@/lib/axios";
import { uploadVideo } from "@/lib/client-functions";
import { checkCreditsAndShowPricing } from '@/utils/pricingPopup'
import { toast } from "sonner";
import Coins from "./Coins";
import { io } from "socket.io-client";
import { useRouter } from 'next/navigation';
import { PricingDialog } from "./pricing/PricingDialog";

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
  const router = useRouter();
  const { user } = useAuth();
  const requiredCredits = 10;
  const isPricingDialogOpen = usePricingDialog((state) => state.isOpen);
  const closePricingDialog = usePricingDialog((state) => state.closePricingDialog);

  useEffect(() => {
    setOutputVideo(null);
    resetStep();
    clearVideo();
    setVideoUrl(null);
    setYoutubeVideoUrl(null);
  }, []);

  const handleBack = () => {
    if (currentStep === 1) {
      router.push('/dashboard');
    } else {
      prevStep();
    }
  };

  const handleGenerateVideo = async () => {
    if (!video && !youtubeVideoUrl) return;
    
    // Credit kontrolü
    if (!checkCreditsAndShowPricing(user?.credits, requiredCredits)) {
      return;
    }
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
        noCaptions: false,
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
      
      const response = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auto-captions`, {
        videoUrl: url,
        fontSettings: currentFontSettings,
      });

      const { processId } = response.data;
          
      socket.on(`progress-${processId}`, (data) => {
        console.log('WebSocket response received:', data);
        
        if (data && typeof data.progress === 'number') {
          setProgress(data.progress);
        }
        
        if (data && data.status) {
          setStatus(data.status);
        }
        
        if (data && data.progress === 100 && data.videoUrl) {
          setOutputVideo(data.videoUrl);
          setLoading(false);
          nextStep();
          socket.disconnect();
        }
        
        if (data && data.error) {
          setLoading(false);
          toast(data.status || "An error occurred during processing");
          socket.disconnect();
        }
      });
      
      if (response.data.videoUrl) {
        setOutputVideo(response.data.videoUrl);
        setLoading(false);
        nextStep();
        socket.disconnect();
      }
    } catch (error) {
      console.error('Error generating video:', error);
      toast("An error occurred while processing your video.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4 min-h-[calc(100vh-70px)]">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading ? (
        <Loading progress={progress} status={status} />
      ) : (
        <div className="mt-4 min-h-[calc(100vh-70px)]">
          {currentStep === 1 && <UploadClip maxGB={1024} maxDuration={180} />}
          {currentStep === 2 && <ChooseFont />}
          {currentStep === 3 && <OutputVideo outputVideo={outputVideo} />}

          <div className="flex justify-between w-full max-w-7xl mx-auto border bg-sidebar p-4 rounded-lg">
            <Button onClick={handleBack} variant="outline" className="w-40 h-11">
              Back
            </Button>
            
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={nextStep}
                disabled={currentStep === 1 && !video && !youtubeVideoUrl}
                className="ml-auto w-40 h-11"
              >
                Next
              </Button>
            ) : currentStep === 2 ? (
              <Button
                onClick={handleGenerateVideo}
                disabled={loading || (!video && !youtubeVideoUrl)}
                className="ml-auto w-40 h-11"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />{requiredCredits}</span>
                  </span>
                )}
              </Button>
            ) : null}
          </div>
        </div>
      )}
      
      <PricingDialog 
        open={isPricingDialogOpen} 
        onOpenChange={closePricingDialog}
      />
    </div>
  );
}