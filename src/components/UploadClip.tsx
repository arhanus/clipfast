import { FileVideo, X } from "lucide-react";
import { useLoading, useVideo } from "@/lib/store";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRef } from "react";

export default function UploadClip({maxGB}: {maxGB: number}) {
  const { toast } = useToast();
  const video = useVideo((state) => state.videoFile);
  const videoUrl = useVideo((state) => state.videoUrl);
  const setVideo = useVideo((state) => state.setVideoFile);
  const clearVideo = useVideo((state) => state.clearVideo);
  const isUploading = useLoading((state) => state.loading);
  const setIsUploading = useLoading((state) => state.setLoading);
  
  const inputRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(isUploading) return;
    setIsUploading(true);

    const file = e.target.files?.[0];
    if (file) {
      if (file.size > maxGB * 1024 * 1024 * 1024) {
        toast({
          title: "Error",
          description: `File size must be less than ${maxGB}GB`,
          variant: "destructive",
        });
        return;
      }
      setVideo(file);
      const url = URL.createObjectURL(file);
      useVideo.getState().setVideoUrl(url);
    }
    setIsUploading(false);
  };

  const handleClearVideo = (e: React.MouseEvent) => {
    e.preventDefault();
    clearVideo();
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <label
        htmlFor="video-upload"
        className={`relative cursor-pointer group aspect-[9/16] max-h-[608px] md:aspect-video w-full flex flex-col items-center justify-center rounded-lg border-2 border-dashed transition-all duration-300 
        ${
          video 
            ? 'border-none bg-zinc-900 overflow-hidden' 
            : 'border-zinc-600 hover:border-zinc-500 bg-zinc-900/10 hover:bg-zinc-900/20'
        }`}
      >
        {video ? (
          <>
            <video
              src={videoUrl || ''}
              className="w-full h-full object-contain"
              controls
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={handleClearVideo}
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 px-4 py-8">
            <FileVideo className="w-12 h-12 text-zinc-600" />
            <div className="text-center">
              <p className="text-zinc-600 font-medium">
                Drag and drop your video here, or click to browse
              </p>
              <p className="text-zinc-500 text-sm mt-1">
                MP4, MOV, or WebM (max {maxGB}GB)
              </p>
            </div>
          </div>
        )}
        <input
          ref={inputRef}
          id="video-upload"
          type="file"
          accept="video/*"
          onChange={handleVideoUpload}
          className="hidden"
        />
      </label>
    </div>
  );
} 