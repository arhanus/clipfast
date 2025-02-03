"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Loader2, Gem } from "lucide-react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Loading from "@/components/Loading";
import { toast } from "@/hooks/use-toast";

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
      // Kredi kontrolü
      const creditCheck = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/update-credits`, {
        amount: 3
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

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generate-image`, {
        prompt: data.prompt,
      });

      if (response.data.success && response.data.imageUrl) {
        setImageUrl(response.data.imageUrl);
        console.log(response.data.imageUrl)
      } else {
        throw new Error(response.data.error || 'Failed to generate image');
      }


    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: "Error",
        description: "An error occurred while generating the image.",
        variant: "destructive"
      });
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
            <span className="flex items-center">
              Generate Image <Gem className="ml-2" /> 3
            </span>
          )}
        </Button>
      </form>

      {imageUrl && (
        <div className="space-y-4 py-8">
          <div className="relative aspect-[9/16] w-full max-w-80 mx-auto overflow-hidden rounded-lg border">
            <img
              src={imageUrl}
              alt="Generated image"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-center">
            <Button 
              onClick={async (e) => {
                e.preventDefault();
                try {
                  const response = await fetch(imageUrl);
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'generated-image.png'; // İndirilen dosyanın adı
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  window.URL.revokeObjectURL(url);
                } catch (error) {
                  console.error('Download error:', error);
                  toast({
                    title: "Error",
                    description: "Failed to download image",
                    variant: "destructive"
                  });
                }
              }}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Image
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}