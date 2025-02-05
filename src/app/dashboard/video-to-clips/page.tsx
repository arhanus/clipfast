"use client";

import { FileVideo, Gem } from "lucide-react";
import { useEffect, useState } from "react";
import Stepper from "@/components/Stepper";
import { Step } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useFont, useLoading, useStep, useVideo } from "@/lib/store";
import { v4 as uuidv4 } from 'uuid';
import ChooseFont from "@/components/ChooseFont";
import Loading from "@/components/Loading";
import ChooseClips from "@/components/ChooseClips";
import { uploadVideo } from "@/lib/client-functions";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import UploadClip from "@/components/UploadClip";
import { toast } from "@/hooks/use-toast";

interface Clip {
  videoUrl: string;
  description: string;
  duration: number;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: <FileVideo className="w-5 h-5" />
  },
  {
    number: 3,
    title: "Choose Font",
    icon: "💬",
  },
  {
    number: 2,
    title: "Choose Clips",
    icon: "✂️",
  },
];

export default function VideoToClip() {
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const resetFont = useFont((state) => state.reset);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
  const [clips, setClips] = useState<Clip[]>([]);
  const video = useVideo((state) => state.videoFile);
  const clearVideo = useVideo((state) => state.clearVideo);
  const isUploading = useLoading((state) => state.loading);

  const [showDialog, setShowDialog] = useState(false);
  useEffect(() => {
    resetStep();
    resetFont();
    clearVideo();
  }, [])
  
  // Frontend tarafında kullanım
  async function videoToClips(file: File) {
    try {
      setLoading(true);
      // Kredi kontrolü
      const creditCheck = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/update-credits`, {
        amount: 20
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
      const fileName = `${uuidv4()}-${file.name}`;
      const uploadResult = await uploadVideo(file, fileName, 'temp');
      console.log('Upload result:', uploadResult);

      
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/video-to-clips`, {
        videoUrl: `https://storage.googleapis.com/clipfast/temp/${fileName}`,
        fontSettings: currentFontSettings,
      });

      const generatedClips = response.data.clips;
     
      return generatedClips;
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "An error occurred while processing your video.",
        variant: "destructive"
      });
      throw error;
    } finally {
      setLoading(false);
    }
  }

  const handleNextStep = async () => {
    if(currentStep === 2 && video){
      const generatedClips = await videoToClips(video);
      setClips(generatedClips);
    }
    nextStep();
  }

  const handlePreviousStep = () => {
    if (currentStep === 3) {
      setShowDialog(true);
    } else {
      prevStep();
    }
  };

  const handleConfirmGoBack = () => {
    setClips([]); // Klipleri temizle
    prevStep();
    setShowDialog(false);
  };

  return (
    
    <div className="w-full p-4">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      {loading ? (
        <Loading text={"Processing the video..."} />
      ) : (
        <div className="mt-8 w-full">
          <div className="flex flex-col justify-center w-full">
          {currentStep === 1 && (
            <UploadClip maxGB={2}/>
          )}
          
          {currentStep === 2 && (
              <ChooseFont />
            )}

            {currentStep === 3 && (
              <ChooseClips clips={clips}  />
            )}

          <div className={`flex items-center justify-between mx-auto mt-4 gap-4 w-full max-w-7xl`}>
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={handlePreviousStep}
                disabled={isUploading}
                className="w-32"
              >
                Back
              </Button>
            )}
            {currentStep < 3 &&
            <Button
              className="ml-auto w-32"
              onClick={handleNextStep}
              disabled={currentStep === 1 && !video}
            >
              {currentStep === 2 ? (
                <span className="flex items-center">
                  Generate <Gem className="ml-2" /> 20
                </span>
              ) : "Next"}
            </Button>}
          </div>
        </div> 
      </div>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              Going back will discard all generated clips. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="mb-3 sm:" onClick={handleConfirmGoBack}>
              Go Back
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
