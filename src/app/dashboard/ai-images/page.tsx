"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, Loader2, Sparkles, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import api from "@/lib/axios";
import { toast } from "sonner";
import Coins from "@/components/Coins";
import { useLoading, useAuth } from "@/lib/store";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import useSWR from "swr";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipProvider } from "@/components/ui/tooltip";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";

interface FormValues {
  prompt: string;
}

export default function Page() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [imagesArray, setImagesArray] = useState<string[]>([]);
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
  const user = useAuth((state) => state.user);
  const setUser = useAuth((state) => state.setUser);

  const updateUserCredits = async (creditsUsed: number) => {
    if (!user || !auth.currentUser) {
      throw new Error('User not authenticated');
    }

    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    const currentCredits = userData.credits || 0;
    const newCredits = currentCredits - creditsUsed;

    if (newCredits < 0) {
      throw new Error('Insufficient credits');
    }

    await updateDoc(userRef, {
      credits: newCredits,
      updatedAt: serverTimestamp()
    });

    // Update local user state
    setUser({ ...user, credits: newCredits });
    
    return newCredits;
  };

  const { data: userImages, isLoading: isLoadingImages } = useSWR(
    "/api/user-images",
    () =>
      api
        .get(`${process.env.NEXT_PUBLIC_API_URL}/api/user-images`, {
          withCredentials: true,
        })
        .then((res) => res.data)
  );

  useEffect(() => {
    if (userImages) {
      const checkAndFilterImages = async () => {
        const imageUrls = userImages.images.map((image: { imageUrl: string }) => image.imageUrl);
        const validUrls = [];

        // Her image URL'ini kontrol et
        for (const url of imageUrls) {
          try {
            const response = await fetch(url, { method: 'HEAD' });
            if (response.ok) {
              validUrls.push(url);
            } else {
              console.log(`Image not accessible: ${url} (Status: ${response.status})`);
            }
          } catch (error) {
            console.log(`Image not accessible: ${url} (Error: ${error})`);
          }
        }

        setImagesArray(validUrls);
      };

      checkAndFilterImages();
    }
  }, [userImages]);

  const onSubmit = async (data: FormValues) => {
    console.log("Form submitted with data:", data);
    if (!data.prompt.trim()) {
      console.log("Empty prompt, returning");
      return;
    }

    const requiredCredits = 15;
    
    // Check credits before starting
    if (!user || user.credits < requiredCredits) {
      toast.error("Insufficient credits! You can upgrade your plan from the pricing page.");
      return;
    }

    console.log("Starting image generation process...");

    setIsGenerating(true);
    // Add a placeholder for the new image
    setImagesArray((prev) => ["loading", ...prev]);

    try {
      // Deduct credits first
      await updateUserCredits(requiredCredits);

      // Get user token
      const userToken = await auth.currentUser?.getIdToken();
      if (!userToken) {
        throw new Error('Unable to get authentication token');
      }

      setProgress(0);
      setStatus("Preparing your masterpiece...");

      // Simulate progress updates
      let currentProgress = 0;
      const progressInterval = setInterval(() => {
        currentProgress += 10;
        if (currentProgress >= 90) {
          clearInterval(progressInterval);
          setProgress(90);
        } else {
          setProgress(currentProgress);
        }
      }, 500);

      setStatus("Generating your image...");

      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: data.prompt,
          userToken: userToken
        }),
      });

      clearInterval(progressInterval);
      setProgress(100);
      setStatus("Image generated successfully!");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate image');
      }

      const result = await response.json();

      if (result.success && result.imageUrl) {
        setIsGenerating(false);
        // Replace the loading placeholder with the new image
        setImagesArray((prev) => [
          result.imageUrl,
          ...prev.filter((url) => url !== "loading"),
        ]);
        toast("Your image has been generated successfully.");
      } else {
        throw new Error('No image URL received');
      }
    } catch (error: Error | unknown) {
      console.error("Error generating image:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while generating the image.";
      toast(errorMessage);
      setIsGenerating(false);
      // Remove the loading placeholder
      setImagesArray((prev) => prev.filter((url) => url !== "loading"));
    }
  };

  const promptLength = watch("prompt")?.length || 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 min-h-[calc(100vh-70px)] flex flex-col items-center pb-6">
      <div className="w-full">
        <Card className="mb-4 border shadow-none bg-sidebar rounded-md">
          <CardHeader className="flex flex-row gap-2">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Create Your Image
            </CardTitle>
            <span className="pb-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">
                      Images are currently stored for only 24 hours.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </span>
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
                    Describe your image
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
                  placeholder="A cinematic shot of a mountain landscape at sunset with dramatic lighting, 8k, hyper-detailed..."
                  className="min-h-24 resize-none dark:bg-muted dark:border-zinc-700"
                  {...register("prompt", {
                    required: "Please enter a prompt",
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
                    Generating...
                  </>
                ) : (
                  <span className="flex items-center gap-4">
                    Generate{" "}
                    <span className="flex items-center gap-1">
                      <Coins size={20} />
                      15
                    </span>
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex-col gap-4"></CardFooter>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Loading skeletons */}
          {isLoadingImages && (
            <>
              {[1, 2, 3, 4].map((index) => (
                <div
                  key={`skeleton-${index}`}
                  className="border rounded-lg overflow-hidden shadow-lg relative"
                >
                  <div className="relative aspect-[9/16] w-full overflow-hidden">
                    <div className="relative w-full h-full">
                      <Skeleton className="w-full h-full absolute inset-0" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-background/80 backdrop-blur-sm rounded-full p-4">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Generated images */}
          {!isLoadingImages &&
            imagesArray.map((imageUrl: string, index: number) => (
              <div
                key={index}
                className="border rounded-lg overflow-hidden shadow-lg group relative"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden">
                  {imageUrl === "loading" ? (
                    <div className="relative w-full h-full">
                      <Skeleton className="w-full h-full absolute inset-0" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-background/80 backdrop-blur-sm rounded-full p-4">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <img
                        src={imageUrl}
                        alt={`Generated image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 translate-y-full opacity-0 transition-all duration-75 group-hover:duration-300 group-hover:translate-y-0 group-hover:opacity-100 ease-out bg-background/90 p-3">
                        <Button
                          onClick={async () => {
                            try {
                              // Backend proxy üzerinden indirme yap
                              const response = await fetch(
                                `/api/download-image?url=${encodeURIComponent(
                                  imageUrl
                                )}`
                              );

                              if (!response.ok) {
                                throw new Error("Download failed");
                              }

                              const blob = await response.blob();
                              const url = window.URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `image-${Date.now()}.png`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              window.URL.revokeObjectURL(url);
                              toast("Image downloaded successfully!");
                            } catch (error) {
                              console.error("Download error:", error);
                              toast(
                                "Failed to download image. Please try again."
                              );
                            }
                          }}
                          variant="outline"
                          className="w-full h-11 flex items-center justify-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
