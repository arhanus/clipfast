"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Loading from "@/components/Loading";

interface FormValues {
  prompt: string;
}

export default function Page() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { register, handleSubmit, watch } = useForm<FormValues>();

  useEffect(() => {
    setIsGenerating(false);
    setImageUrl(null);
  }, [])

  const onSubmit = async (data: FormValues) => {
    if (!data.prompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generate-image`, {
        prompt: data.prompt,
      });

      if (response.data.success && response.data.image) {
        setImageUrl(response.data.image);
      } else {
        throw new Error(response.data.error || 'Failed to generate image');
      }
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      {isGenerating && <Loading text="Generating image..." />}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Enter Prompt</h2>
          <Input
            placeholder="A cinematic shot of a mountain landscape at sunset..."
            className="w-full"
            {...register("prompt", { required: true })}
            disabled={isGenerating}
          />
        </div>

        <Button 
          type="submit" 
          disabled={isGenerating || !watch("prompt")}
          className="w-full"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Image'
          )}
        </Button>
      </form>

      {imageUrl && (
        <div className="space-y-4 py-8">
          <div className="relative aspect-square w-full max-w-2xl mx-auto overflow-hidden rounded-lg border">
            <img
              src={imageUrl}
              alt="Generated image"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-center">
            <Button asChild variant="outline">
              <a 
                href={imageUrl} 
                download="generated-image.png"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download Image
              </a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}