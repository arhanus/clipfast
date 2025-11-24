"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { useFont, useGameplay, useLoading, useStep, useVideo, useAuth, usePricingDialog } from "@/lib/store";
import Loading from "./Loading";
import ChooseGameplay from "./ChooseGameplay";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step } from "@/lib/types";
import UploadClip from "./UploadClip";
import { uploadVideo } from "@/lib/client-functions";
import api from "@/lib/axios";
import { checkCreditsAndShowPricing } from '@/utils/pricingPopup'
import { toast } from "sonner";
import Coins from "./Coins";
import { io } from "socket.io-client";
import { useRouter } from "next/navigation";
import { PricingDialog } from "./pricing/PricingDialog";

export default function SplitScreen({ STEPS }: { STEPS: Step[] }) {
  const userVideo = useVideo((state) => state.videoFile);
  const youtubeVideoUrl = useVideo((state) => state.youtubeVideoUrl);
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useAuth(); // Kullanıcı bilgilerini al
  const isPricingDialogOpen = usePricingDialog((state) => state.isOpen);
  const closePricingDialog = usePricingDialog((state) => state.closePricingDialog);

  const messageRef = useRef<HTMLParagraphElement | null>(null);

  // Global state from store
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const selectedGameplay = useGameplay((state) => state.publicUrl);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
  const resetGameplay = useGameplay((state) => state.reset);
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
    resetGameplay();
    clearVideo();
    setVideoUrl(null);
    setYoutubeVideoUrl(null);
  }, []);

  

  // Navigation functions
  const goNextStep = () => {
    if (currentStep < STEPS.length) {
      nextStep();
    }
  };

  const goPrevStep = () => {
    if (currentStep === 1) {
      router.push('/dashboard');
    } else if (currentStep > 1) {
      prevStep();
    }
  };
  const mergeVideosWithCaptions = async () => {
    if (!userVideo && !youtubeVideoUrl || !selectedGameplay) {
      alert("Please complete all selections");
      return;
    }

    // Credit kontrolü - Split Screen için 25 kredi gerekli
    if (!checkCreditsAndShowPricing(user?.credits, 25)) {
      return;
    }
    
    setStatus("Starting process...");
    setProgress(0);
    setLoading(true);
    
    try {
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
      
      let videoUrlToUse = youtubeVideoUrl;

      if(videoUrlToUse === null && userVideo !== null){
        const { url } = await uploadVideo(userVideo, 'temp');
        videoUrlToUse = url;
      }
      
      const socket = io(process.env.NEXT_PUBLIC_API_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling']
      });

      socket.on('connect', () => {
      });
      
      socket.on('connect_error', () => {
      });

      const response = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/split-screen`, {
        userVideoUrl: videoUrlToUse,
        gameplayUrl: selectedGameplay,
        fontSettings: currentFontSettings,
      }, {
        withCredentials: true
      });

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
        
        if (data.progress === 100 && data.videoUrl) {
          setOutputVideo(data.videoUrl);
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
      
      // API yanıtında videoUrl varsa (senkron işlem durumunda)
      if (response.data.videoUrl) {
        setOutputVideo(response.data.videoUrl);
        setLoading(false);
        nextStep();
        socket.disconnect();
      }

    } catch (error) {
      console.error("Video merge error:", error);
      toast("An error occurred while processing your video. We refunded your credits.");
      if (messageRef.current) {
        messageRef.current.innerHTML = error instanceof Error 
          ? error.message 
          : "Error processing video";
      }
      setLoading(false);
    }
    
  };

  return (
    <div className="w-full h-full mt-4" suppressHydrationWarning>
      {loading ? (
        <Loading progress={progress} status={status}/>
      ) : (
        <div className="h-full">
          {/* Step 1: Video Upload */}
          {currentStep === 1 && (
            <UploadClip maxGB={1024} maxDuration={180}/>
          )}

          {/* Step 2: Gameplay Selection */}
          {currentStep === 2 && <ChooseGameplay />}

          {/* Step 3: Font Selection */}
          {currentStep === 3 && <ChooseFont />}

          {/* Step 4: Output Display */}
          {currentStep === 4 && <OutputVideo outputVideo={outputVideo} />}

          {/* Navigation Buttons */}
          <div className="flex justify-between w-full max-w-7xl mx-auto border bg-sidebar p-4 rounded-lg">
            <Button className="w-40 h-11" onClick={goPrevStep} variant={"outline"}>
              Back
            </Button>
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={goNextStep}
                disabled={
                  (currentStep === 1 && !userVideo && !youtubeVideoUrl) ||
                  (currentStep === 2 && !selectedGameplay)
                }
                className="ml-auto w-40 h-11"
              >
                Next
              </Button>
            ) : currentStep === STEPS.length - 1 ? (
              <Button
                onClick={mergeVideosWithCaptions}
                disabled={
                  loading || !userVideo && !youtubeVideoUrl || !selectedGameplay
                }
                className="ml-auto w-40 h-11"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />25</span>
                  </span>
                )}
              </Button>
            ) : null}
          </div>

          <p ref={messageRef} className="text-sm text-gray-600"></p>
        </div>
      )}
      
      <PricingDialog 
        open={isPricingDialogOpen} 
        onOpenChange={closePricingDialog}
      />
    </div>
  );
}