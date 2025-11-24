"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, Loader2, Video } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import Coins from "@/components/Coins";
import { useLoading, useAuth, usePricingDialog } from "@/lib/store";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { checkCreditsAndShowPricing } from '@/utils/pricingPopup';
import { PricingDialog } from '@/components/pricing/PricingDialog';

interface FormValues {
  prompt: string;
}

export default function Page() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoOutput, setVideoOutput] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>();
  const setProgress = useLoading((state) => state.setProgress);
  const setStatus = useLoading((state) => state.setStatus);
  const progress = useLoading((state) => state.progress);
  const status = useLoading((state) => state.status);
  const { user } = useAuth();
  const isPricingDialogOpen = usePricingDialog((state) => state.isOpen);
  const closePricingDialog = usePricingDialog((state) => state.closePricingDialog);

  const onSubmit = async (data: FormValues) => {
    if (!data.prompt.trim()) {
      return;
    }

    // Credit kontrolü - Veo Video için 100 kredi
    if (!checkCreditsAndShowPricing(user?.credits, 100)) {
      return;
    }

    setIsGenerating(true);
    setVideoOutput(null);

    try {
      setProgress(0);
      setStatus("Initializing video generation...");

      // Simulate progress updates for video generation (slower process)
      let currentProgress = 0;
      const progressInterval = setInterval(() => {
        currentProgress += 2;
        if (currentProgress >= 85) {
          clearInterval(progressInterval);
          setProgress(85);
          setStatus("Finalizing video generation...");
        } else {
          setProgress(currentProgress);
          if (currentProgress < 30) {
            setStatus("Processing your prompt with Veo AI...");
          } else if (currentProgress < 60) {
            setStatus("Generating video frames...");
          } else {
            setStatus("Rendering final video...");
          }
        }
      }, 3000);

      setStatus("Starting video generation with Veo...");

      // Get token from localStorage for Authorization header
      const token = localStorage.getItem('token');
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/veo-video`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ prompt: data.prompt }),
      });

      clearInterval(progressInterval);
      setProgress(100);
      setStatus("Video generated successfully!");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const result = await response.json();

      if (result.success && result.videoUrl) {
        setVideoOutput(result.videoUrl);
        setIsGenerating(false);
        toast("Your video has been generated successfully.");
      } else {
        throw new Error('No video URL received');
      }
    } catch (error: Error | unknown) {
      console.error("Error generating video:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while generating the video.";
      toast.error(errorMessage);
      setIsGenerating(false);
    }
  };

  const downloadVideo = async (url: string) => {
    try {
      const response = await fetch(url, {
        method: 'GET',
      });
      
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `veo-video-${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast("Video downloaded successfully!");
    } catch (error) {
      console.error('Download error:', error);
      toast.error("Failed to download the video file.");
    }
  };

  const promptLength = watch("prompt")?.length || 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 min-h-[calc(100vh-70px)] flex flex-col items-center pb-6">
      <div className="w-full">
        <Card className="mb-4 border shadow-none bg-sidebar rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              Generate Video with Veo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              id="generate-form"
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label htmlFor="prompt" className="text-sm font-medium">
                    Describe your video
                  </label>
                  <span
                    className={cn(
                      "text-xs",
                      promptLength > 900
                        ? "text-amber-500"
                        : "text-muted-foreground",
                      promptLength > 1000 ? "text-red-500" : ""
                    )}
                  >
                    {promptLength}/1000
                  </span>
                </div>
                <Textarea
                  id="prompt"
                  placeholder="A cinematic shot of a person walking through a futuristic city at night, with neon lights reflecting on wet streets, slow motion, 4k..."
                  className="min-h-32 resize-none dark:bg-muted dark:border-zinc-700"
                  {...register("prompt", {
                    required: "Please enter a video prompt",
                    maxLength: {
                      value: 1000,
                      message: "Prompt cannot exceed 1000 characters",
                    },
                  })}
                  disabled={isGenerating}
                  maxLength={1000}
                />
                {errors.prompt && (
                  <p className="text-sm text-red-500">
                    {errors.prompt.message}
                  </p>
                )}
              </div>

              {isGenerating && (
                <div className="w-full space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{status}</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}

              <Button
                type="submit"
                disabled={isGenerating || !watch("prompt")}
                className="w-full h-11"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Video...
                  </>
                ) : (
                  <span className="flex items-center gap-4">
                    Generate Video{" "}
                    <span className="flex items-center gap-1">
                      <Coins size={20} />
                      100
                    </span>
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {videoOutput && (
          <Card className="border shadow-none bg-sidebar rounded-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Generated Video
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                  <video
                    src={videoOutput}
                    controls
                    className="w-full h-full object-cover"
                  >
                    Your browser does not support the video element.
                  </video>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    onClick={() => downloadVideo(videoOutput)}
                    variant="outline"
                    className="flex-1 h-11 flex items-center justify-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download Video
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      <PricingDialog 
        open={isPricingDialogOpen} 
        onOpenChange={closePricingDialog}
      />
    </div>
  );
}
