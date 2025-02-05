"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Gem } from "lucide-react";
import { Button } from "./ui/button";
import { useFont, useGameplay, useLoading, useStep, useVideo } from "@/lib/store";
import Loading from "./Loading";
import ChooseGameplay from "./ChooseGameplay";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step,  Caption } from "@/lib/types";
import UploadClip from "./UploadClip";
import { v4 as uuidv4 } from 'uuid';
import { generateCaptions, uploadVideo } from "@/lib/client-functions";
import axios from "axios";
import { toast } from "@/hooks/use-toast";

export default function SplitScreen({ STEPS }: { STEPS: Step[] }) {
  // State management
  const userVideo = useVideo((state) => state.videoFile);
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const noCaptions = useFont((state) => state.noCaptions);

  // Refs
  const messageRef = useRef<HTMLParagraphElement | null>(null);

  // Global state from store
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const selectedGameplay = useGameplay((state) => state.gameplayUrl);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
  const resetGameplay = useGameplay((state) => state.reset);
  const clearVideo = useVideo((state) => state.clearVideo);
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    setOutputVideo(null);
    resetStep();
    resetGameplay();
    clearVideo();
  }, []);

  

  // Navigation functions
  const goNextStep = () => {
    if (currentStep < STEPS.length) {
      nextStep();
    }
  };

  const goPrevStep = () => {
    if (currentStep > 1) {
      prevStep();
    }
  };
  const mergeVideosWithCaptions = async () => {
    if (!userVideo || !selectedGameplay) {
      alert("Please complete all selections");
      return;
    }

    setLoading(true);
    
    try {
      // Kredi kontrolü
      const creditCheck = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/update-credits`, {
        amount: 10
      }, {
        withCredentials: true
      });

      if (!creditCheck.data.success) {
        toast({
          title: "Error",
          description: "Insufficient credits. Please upgrade your plan.",
          variant: "destructive"
        });
        return;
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
        oneWord: useFont.getState().oneWord
      };

      //Create the captions
      let captions: Caption[] = [];
      if(!noCaptions){
        captions = await generateCaptions(userVideo);
      }

      //Upload video to storage
      const fileName = `${uuidv4()}-${userVideo.name}`;
      const { url } = await uploadVideo(userVideo, fileName, 'temp');

      const response = await axios.post(`${API_URL}/api/split-screen`, {
        userVideoUrl: url,
        gameplayUrl: selectedGameplay,
        captions: captions,
        fontSettings: currentFontSettings
      });

      if (response.data && response.data.videoUrl) {
        setOutputVideo(response.data.videoUrl);
        nextStep();
      } else {
        throw new Error('Invalid response from server');
      }

    } catch (error) {
      console.error("Video merge error:", error);
      toast({
        title: "Error",
        description: "An error occurred while processing your video.",
        variant: "destructive"
      });
      if (messageRef.current) {
        messageRef.current.innerHTML = error instanceof Error 
          ? error.message 
          : "Error processing video";
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full p-4" suppressHydrationWarning>
      {loading ? (
        <Loading text={"Processing the clip..."}/>
      ) : (
        <div className="h-full">
          {/* Step 1: Video Upload */}
          {currentStep === 1 && (
            <UploadClip maxGB={1024}/>
          )}

          {/* Step 2: Gameplay Selection */}
          {currentStep === 2 && <ChooseGameplay />}

          {/* Step 3: Font Selection */}
          {currentStep === 3 && <ChooseFont />}

          {/* Step 4: Output Display */}
          {currentStep === 4 && <OutputVideo outputVideo={outputVideo} />}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-4 w-full max-w-7xl mx-auto">
            {currentStep > 1 && (
              <Button onClick={goPrevStep} variant={"outline"}>
                Back
              </Button>
            )}
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={goNextStep}
                disabled={
                  (currentStep === 1 && !userVideo) ||
                  (currentStep === 2 && !selectedGameplay)
                }
                className="ml-auto"
              >
                Next
              </Button>
            ) : currentStep === STEPS.length - 1 ? (
              <Button
                onClick={mergeVideosWithCaptions}
                disabled={
                  loading || !userVideo || !selectedGameplay
                }
                className="ml-auto"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center">
                    Generate Clip <Gem className="ml-2" /> 10
                  </span>
                )}
              </Button>
            ) : null}
          </div>

          <p ref={messageRef} className="text-sm text-gray-600"></p>
        </div>
      )}
    </div>
  );
}