"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Loader2, Sparkles, Zap } from "lucide-react"
import { useForm } from "react-hook-form"
import axios from "axios"
import { toast } from "@/hooks/use-toast"
import Coins from "@/components/Coins"
import { useLoading } from "@/lib/store"
import { io } from "socket.io-client"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import useSWR from "swr"
import { Skeleton } from "@/components/ui/skeleton"

interface FormValues {
  prompt: string
}

export default function Page() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [imagesArray, setImagesArray] = useState<string[]>([])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>()
  const setProgress = useLoading((state) => state.setProgress)
  const setStatus = useLoading((state) => state.setStatus)
  const progress = useLoading((state) => state.progress)
  const status = useLoading((state) => state.status)

  const { data: userImages, isLoading: isLoadingImages } = useSWR('/api/user-images', () =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user-images`, {
      credentials: 'include'
    }).then(res => res.json())
  )

  useEffect(() => {
    if (userImages) {
      setImagesArray(userImages.images.map((image: { imageUrl: string }) => image.imageUrl))
    }
  }, [userImages])

  const onSubmit = async (data: FormValues) => {
    if (!data.prompt.trim()) return

    const socket = io(process.env.NEXT_PUBLIC_API_URL || "", {
      withCredentials: true,
      transports: ["websocket", "polling"],
    })

    setIsGenerating(true)
    // Add a placeholder for the new image
    setImagesArray(prev => ["loading", ...prev])

    try {
      setProgress(0)
      setStatus("Preparing your masterpiece...")

      socket.on("connect", () => {
        console.log("Socket connected:", socket.id)
      })

      socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error)
        toast({
          title: "Connection Error",
          description: "Failed to connect to the server. Please try again.",
          variant: "destructive",
        })
        setIsGenerating(false)
        // Remove the loading placeholder
        setImagesArray(prev => prev.filter(url => url !== "loading"))
      })

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/generate-image`,
        { prompt: data.prompt },
        { withCredentials: true },
      )

      const { processId } = response.data

      socket.on(`progress-${processId}`, (data) => {
        if (typeof data.progress === "number") {
          setProgress(data.progress)
        }

        if (typeof data.status === "string") {
          setStatus(data.status)
        }

        if (data.progress === 100 && data.imageUrl) {
          setIsGenerating(false)
          // Replace the loading placeholder with the new image
          setImagesArray(prev => [data.imageUrl, ...prev.filter(url => url !== "loading")])
          toast({
            title: "Success!",
            description: "Your image has been generated successfully.",
          })
          socket.disconnect()
        }

        if (data.status === "Error") {
          setIsGenerating(false)
          // Remove the loading placeholder
          setImagesArray(prev => prev.filter(url => url !== "loading"))
          toast({
            title: "Error",
            description: data.error || "An error occurred during processing",
            variant: "destructive",
          })
          socket.disconnect()
        }
      })
    } catch (error) {
      console.error("Error generating image:", error)
      toast({
        title: "Error",
        description: "An error occurred while generating the image.",
        variant: "destructive",
      })
      socket.disconnect()
      setIsGenerating(false)
      // Remove the loading placeholder
      setImagesArray(prev => prev.filter(url => url !== "loading"))
    }
  }

  const promptLength = watch("prompt")?.length || 0

  return (
    <div className="w-full max-w-7xl mx-auto px-4 min-h-[calc(100vh-70px)] flex flex-col items-center">
      <div className="w-full">
        <Card className="mb-4 border shadow-none bg-sidebar rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Create Your Image
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form id="generate-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label htmlFor="prompt" className="text-sm font-medium">
                    Describe your image
                  </label>
                  <span
                    className={cn(
                      "text-xs",
                      promptLength > 900 ? "text-amber-500" : "text-muted-foreground",
                      promptLength > 1000 ? "text-red-500" : "",
                    )}
                  >
                    {promptLength}/1000
                  </span>
                </div>
                <Textarea
                  id="prompt"
                  placeholder="A cinematic shot of a mountain landscape at sunset with dramatic lighting, 8k, hyper-detailed..."
                  className="min-h-24 resize-none bg-white dark:bg-muted border dark:border-zinc-700"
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
                {errors.prompt && <p className="text-sm text-red-500">{errors.prompt.message}</p>}
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex-col gap-4">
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
              form="generate-form"
              disabled={isGenerating || promptLength === 0 || promptLength > 1000}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <span className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Generate Image
                  <span className="flex items-center gap-1 ml-1 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                    <Coins size={14} />
                    30
                  </span>
                </span>
              )}
            </Button>
          </CardFooter>
        </Card>
          
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 bg-sidebar border rounded-lg p-4">
          {/* Loading skeletons */}
          {isLoadingImages && (
            <>
              {[1, 2, 3, 4].map((index) => (
                <div key={`skeleton-${index}`} className="border rounded-lg overflow-hidden shadow-lg relative">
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
          {!isLoadingImages && imagesArray.map((imageUrl: string, index: number) => (
            <div key={index} className="border rounded-lg overflow-hidden shadow-lg group relative">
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
                            const response = await fetch(imageUrl)
                            const blob = await response.blob()
                            const url = window.URL.createObjectURL(blob)
                            const link = document.createElement("a")
                            link.href = url
                            link.download = `image-${index + 1}.png`
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)
                            window.URL.revokeObjectURL(url)

                            toast({
                              title: "Download Started",
                              description: "Your image is being downloaded.",
                            })
                          } catch (error) {
                            console.error("Download error:", error)
                            toast({
                              title: "Download Failed",
                              description: "Failed to download image. Please try again.",
                              variant: "destructive",
                            })
                          }
                        }}
                        variant="outline"
                        className="w-full flex items-center justify-center gap-2"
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
  )
}

