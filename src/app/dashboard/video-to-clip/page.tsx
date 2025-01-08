"use client";

import { FileVideo } from "lucide-react";
import { useEffect, useState } from "react";
import Stepper from "@/components/Stepper";
import { Step } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useFont, useLoading, useStep } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid';
import ChooseFont from "@/components/ChooseFont";
import Loading from "@/components/Loading";
import ChooseClips from "@/components/ChooseClips";
import { uploadVideo } from "@/lib/functions";

interface Clip {
  videoUrl: string;
  description: string;
  duration: number;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: <FileVideo className="w-5 h-5" />,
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
  const { toast } = useToast();
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const selectedFont = useFont((state) => state.fontStyle);
  const [userVideo, setUserVideo] = useState<File | null>(null);
  const resetFont = useFont((state) => state.reset);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const resetStep = useStep((state) => state.reset);
  const [isUploading, setIsUploading] = useState(false);
  const [clips, setClips] = useState<Clip[]>([]);
  useEffect(() => {
    resetStep();
    resetFont();
  }, [])
  
  // Frontend tarafında kullanım
  async function analyzeVideo(file: File) {
    try {
      setLoading(true);
      const fileName = `${uuidv4()}-${file.name}`;

      await uploadVideo(file, fileName);
      
      const clipVideo = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/analyze-video`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          videoUrl: `https://storage.googleapis.com/clipfast/videos/${fileName}.mp4`
        })
      });

      const clipVideoData = await clipVideo.json();
      return clipVideoData;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsUploading(true)
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024 * 1024) {
        // 1GB
        toast({
          title: "Error",
          description: "File size must be less than 1GB",
          variant: "destructive",
        });
        return;
      }
      setUserVideo(file);
    }
    setIsUploading(false)
  };

  const handleNextStep = async () => {
    if(currentStep === 2 && userVideo){
      const clips = await analyzeVideo(userVideo);
      setClips(clips);
    }
    nextStep();
  }

  return (
    
    <div className="w-full">
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      {loading ? (
        <Loading text={"Processing the video..."} />
      ) : (
        <div className="mt-8 w-full">
          <div className="flex flex-col justify-center w-full">
          {currentStep === 1 && (
            <label
            htmlFor="video-upload"
            className="p-4 flex flex-col items-center justify-center mx-auto aspect-[9/16] lg:aspect-video w-8/12 sm:w-6/12 lg:w-7/12 border-2 border-dashed rounded-xl cursor-pointer bg-background hover:bg-accent/50 border-muted-foreground/25 hover:border-muted-foreground/50 transition-all duration-300"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <FileVideo className="w-12 h-12 mb-4 text-muted-foreground" />
              <p className="mb-2 text-sm text-muted-foreground">
                <span className="font-semibold">Click to upload</span> or drag
                and drop
              </p>
              <p className="text-xs text-muted-foreground/75">
                MP4, MOV, or WebM (MAX. 2GB)
              </p>
            </div>
            {userVideo && (
              <div className="text-sm text-muted-foreground mt-2">
                Selected: {userVideo.name}
              </div>
            )}
            <input
              id="video-upload"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={handleVideoUpload}
              disabled={isUploading}
            />
          </label>
          )}
          
          {currentStep === 2 && (
              <ChooseFont />
            )}

            {currentStep === 3 && (
              <ChooseClips clips={clips}  />
            )}

          <div className={`flex items-center justify-between ${currentStep === 1 ? "md:w-7/12" : "md:w-10/12"} mx-auto mt-4 gap-4`}>
            {currentStep > 1 && (
              <Button
                variant="outline"
                className="mt-4 w-36"
                onClick={prevStep}
                disabled={isUploading}
              >
                Back
              </Button>
            )}
            
            <Button
              className="mt-4 w-36 ml-auto"
              onClick={handleNextStep}
              disabled={!userVideo || isUploading || !selectedFont}
            >
              {isUploading ? "Uploading..." : "Next"}
            </Button>
          </div>
        </div> 
      </div>
      )}
    </div>
  );
}
