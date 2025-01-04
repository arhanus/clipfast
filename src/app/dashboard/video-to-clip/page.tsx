"use client";

import { FileVideo } from "lucide-react";
import { useState } from "react";
import Stepper from "@/components/Stepper";
import { Step } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useStep } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
const STEPS: Step[] = [
  {
    number: 1,
    title: "Upload Video",
    icon: <FileVideo className="w-5 h-5" />,
  },
  {
    number: 2,
    title: "Choose Clips",
    icon: "✂️",
  },
  {
    number: 3,
    title: "Choose Font",
    icon: "💬",
  },
  {
    number: 4,
    title: "Preview",
    icon: "👁️",
  },
];

export default function VideoToClip() {
  const { toast } = useToast();
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const [userVideo, setUserVideo] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Frontend tarafında kullanım
  async function analyzeVideo(file: File) {
    try {
      /* const fileName = `${uuidv4()}-${file.name}`;
      // Content-Type header'ı eklendi
      const response = await fetch("http://localhost:8000/api/generate-signed-url", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'  // Bu header eksikti
        },
        body: JSON.stringify({ 
          fileName: fileName,
          contentType: file.type  // Content type'ı da gönderelim
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get signed URL');
      }

      const data = await response.json();
      
      if (!data.success || !data.signedUrl) {
        throw new Error(data.error || 'Failed to get signed URL');
      }

      // Signed URL ile upload
      const uploadResponse = await fetch(data.signedUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      } */
       
      const clipVideo = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/analyze-video`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          videoUrl: "https://storage.googleapis.com/long-videos/6fb5c4be-7949-470c-a2d9-675489960f34-david-goggins.mp4"
        })
      });
      const clipVideoData = await clipVideo.json();
      console.log("clipVideoData: ", clipVideoData);
      return clipVideoData;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  const handleUpload = async (file: File) => {
    try {
      setIsUploading(true);

      const uploadResponse = await analyzeVideo(file);

      toast({
        title: "Success",
        description: "Video uploaded successfully",
      });
      console.log("uploadResponse: ", uploadResponse);
      return uploadResponse;
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Error",
        description: "Failed to upload video",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      await handleUpload(file);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-5xl">
      <Stepper currentStep={currentStep} STEPS={STEPS} />

      <div className="mt-8">
        <div className="flex flex-col items-center justify-center w-full">
          <label
            htmlFor="video-upload"
            className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-background hover:bg-accent/50 border-muted-foreground/25 hover:border-muted-foreground/50 transition-all duration-300"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <FileVideo className="w-12 h-12 mb-4 text-muted-foreground" />
              <p className="mb-2 text-sm text-muted-foreground">
                <span className="font-semibold">Click to upload</span> or drag
                and drop
              </p>
              <p className="text-xs text-muted-foreground/75">
                MP4, MOV, or WebM (MAX. 1GB)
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
          
          <div className="flex items-center w-full mt-4">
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
              onClick={nextStep}
              disabled={!userVideo || isUploading}
            >
              {isUploading ? "Uploading..." : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
