"use client"
import { useEffect, useState } from "react";
import { useFont, useLoading, useStep, useVideo } from "@/lib/store";
import Stepper from "./Stepper";
import UploadClip from "./UploadClip";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step } from "@/lib/types";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import Loading from "./Loading";
import axios from "axios";
import { v4 as uuidv4 } from 'uuid';
import { generateCaptions, uploadVideo } from "@/lib/client-functions";
import { toast } from "@/hooks/use-toast";
import { Gem } from "lucide-react";

const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: "📤",
  },
  {
    number: 2,
    title: "Choose Font",
    icon: "💬",
  },
  {
    number: 3,
    title: "Output",
    icon: "✨",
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
  const clearVideo = useVideo((state) => state.clearVideo);

  useEffect(() => {
    resetStep();
    clearVideo();
    return () => {
      clearVideo();
    };
  }, []);

  const handleGenerateVideo = async () => {
    if (!video) return;
    
    setLoading(true);
    try {
      // Önce kredi kontrolü yap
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

      // Kredi yeterliyse devam et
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
      };

      const fileName = `${uuidv4()}-${video.name}`;
      const { url } = await uploadVideo(video, fileName, 'temp');
      
      const captions = await generateCaptions(video);

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auto-captions`, {
        videoUrl: url,
        fontSettings: currentFontSettings,
        captions: captions
      });

      if (response.data && response.data.videoUrl) {
        setOutputVideo(response.data.videoUrl);
        nextStep();
      }
    } catch (error) {
      console.error('Error generating video:', error);
      toast({
        title: "Error",
        description: "An error occurred while processing your video.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-4">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading ? (
        <Loading text="Processing your video..." />
      ) : (
        <div className="mt-8">
          {currentStep === 1 && <UploadClip maxGB={2} />}
          {currentStep === 2 && <ChooseFont />}
          {currentStep === 3 && <OutputVideo outputVideo={outputVideo} />}

          <div className="flex justify-between mt-4 w-full max-w-7xl mx-auto">
            {currentStep > 1 && (
              <Button onClick={prevStep} variant="outline">
                Back
              </Button>
            )}
            
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={nextStep}
                disabled={currentStep === 1 && !video}
                className="ml-auto"
              >
                Next
              </Button>
            ) : currentStep === 2 ? (
              <Button
                onClick={handleGenerateVideo}
                disabled={loading || !video}
                className="ml-auto"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center">
                    Generate Video <Gem className="ml-2" /> 10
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