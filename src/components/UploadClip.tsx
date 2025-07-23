import { FileVideo, X, Check } from "lucide-react";
import { useLoading, useVideo } from "@/lib/store";
import { Button } from "./ui/button";
import { useRef, useState } from "react";
import { Input } from "./ui/input";
import { Controller } from "react-hook-form";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { usePathname } from "next/navigation";

interface UploadClipProps {
  maxGB: number;
  maxDuration?: number; // Dakika cinsinden
}

const UploadClip = ({ maxGB, maxDuration = 180 }: UploadClipProps) => {
  const [showCheck, setShowCheck] = useState(false);
  const video = useVideo((state) => state.videoFile);
  const setVideo = useVideo((state) => state.setVideoFile);
  const clearVideo = useVideo((state) => state.clearVideo);
  const isUploading = useLoading((state) => state.loading);
  const setIsUploading = useLoading((state) => state.setLoading);
  const setVideoUrl = useVideo((state) => state.setVideoUrl);
  const videoUrl = useVideo((state) => state.videoUrl);
  const setYoutubeVideoUrl = useVideo((state) => state.setYoutubeVideoUrl);
  const youtubeVideoUrl = useVideo((state) => state.youtubeVideoUrl);
  const inputRef = useRef<HTMLInputElement>(null);
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      url: ''
    }
  });
  const pathname = usePathname()

  
  const handleImport = async (data: { url: string }) => {
    // Eğer URL boş ise validasyon yapmadan çık
    if (!data.url.trim()) {
      return;
    }

    if(!validateVideoUrl(data.url)){
      return;
    }

    // YouTube video süresini kontrol et
    try {
      const videoId = extractYouTubeVideoId(data.url);
      if (!videoId) {
        toast("Could not extract video ID from URL");
        return;
      }

      const duration = await getYouTubeVideoDuration(videoId);
      
      if (duration > maxDuration && (pathname === "/dashboard/split-screen" || pathname === "/dashboard/ai-auto-captions")) { // maxDuration dakika cinsinden, saniyeye çevir
        toast(`Video duration must be less than ${maxDuration / 60} minutes`);
        return;
      }
      
      setYoutubeVideoUrl(data.url);
      setShowCheck(true);
      setTimeout(() => setShowCheck(false), 2000);
    } catch (error) {
      console.error("Error checking YouTube video duration:", error);
      toast("Could not verify video duration");
    }
  }

  // YouTube video ID'sini URL'den çıkar
  const extractYouTubeVideoId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  // YouTube API ile video süresini al
  const getYouTubeVideoDuration = async (videoId: string): Promise<number> => {
    try {
      const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${process.env.NEXT_PUBLIC_YOUTUBE_API_KEY}`);
      if (!response.ok) {
        throw new Error('Failed to fetch video duration');
      }
      const data = await response.json();
      
      if (!data.items || data.items.length === 0) {
        throw new Error('Video not found');
      }
      
      const duration = data.items[0].contentDetails.duration;
      
      // ISO 8601 duration formatını saniyeye çevir (PT1M30S -> 90)
      const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
      if (!match) {
        throw new Error('Invalid duration format');
      }
      
      const hours = parseInt(match[1] || '0');
      const minutes = parseInt(match[2] || '0');
      const seconds = parseInt(match[3] || '0');
      
      return hours * 3600 + minutes * 60 + seconds;
    } catch (error) {
      console.error("Error fetching YouTube video duration:", error);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isUploading) return;
    setIsUploading(true);

    const file = e.target.files?.[0];
    if (!file) {
      setIsUploading(false);
      return;
    }
    console.log("file", file);
    // Her yeni yükleme denemesinde mevcut videoyu temizle
    clearVideo();
    if (inputRef.current) inputRef.current.value = "";

    try {
      // Dosya boyutu kontrolü
      if (file.size > maxGB * 1024 * 1024) {
        toast(`File size must be less than ${maxGB}MB`);
        return;
      }

      // Video süre kontrolü
      const videoElement = document.createElement("video");
      const objectUrl = URL.createObjectURL(file);
      videoElement.preload = "metadata";

      const cleanup = () => {
        if (videoElement) {
          videoElement.pause();
          videoElement.removeAttribute("src");
          videoElement.load();
          videoElement.remove();
        }
        URL.revokeObjectURL(objectUrl);
      };

      const duration = await new Promise<number>((resolve, reject) => {
        let hasResolved = false;

        videoElement.onloadedmetadata = () => {
          if (!hasResolved) {
            hasResolved = true;
            const duration = videoElement.duration;
            console.log("Video duration:", duration);
            cleanup();
            resolve(duration);
          }
        };

        videoElement.onerror = () => {
          if (!hasResolved) {
            hasResolved = true;
            cleanup();
            reject("Error loading video");
          }
        };

        setTimeout(() => {
          if (!hasResolved) {
            hasResolved = true;
            cleanup();
            reject("Timeout loading video metadata");
          }
        }, 2000);

        videoElement.src = objectUrl;
      });

      // Süre kontrolü

      console.log("Max duration:", maxDuration, "Current duration:", duration);

      if (
        !Number.isFinite(duration) ||
        duration <= 0 ||
        Math.ceil(duration) > maxDuration
      ) {
        cleanup();
        clearVideo();
        if (inputRef.current) inputRef.current.value = "";

        toast(`Video duration must be less than ${
            maxDuration / 60
          } minutes`);
        return;
      }

      // Sadece tüm kontroller başarılı olduktan sonra videoyu set et
      setVideo(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    } catch (error) {
      console.error("Error checking video duration:", error);
      toast("Could not verify video duration");
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearVideo = (e: React.MouseEvent) => {
    e.preventDefault();
    clearVideo();
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const validateVideoUrl = (url: string) => {
    try {
      // Boş URL kontrolü
      if (!url.trim()) {
        return false;
      }

      // URL formatını kontrol et
      new URL(url);
      
      // Sadece YouTube URL formatları (normal video ve shorts)
      const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)[a-zA-Z0-9_-]{11}/;
      
      if (youtubeRegex.test(url)) {
        return true;
      }
      
      toast("Please enter a valid YouTube video URL");
      return false;
    } catch {
      // Boş URL durumunda toast gösterme
      if (!url.trim()) {
        return false;
      }
      
      toast("Please enter a valid YouTube URL");
      return false;
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-4 h-full pb-4 mb-4 bg-sidebar p-4 rounded-lg border">
      {/* URL input kısmı - 1/3 yükseklik */}
      <div className="min-h-1/4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-zinc-400">Paste a YouTube URL</span>
        </div>

        <form onSubmit={handleSubmit(handleImport)} className="flex flex-col items-center gap-2">
         
          <Controller
            control={control}
            name="url"
            render={({ field }) => (
            <Input
              type="url"
              placeholder="https://youtube.com/..."
              className="flex-1 border py-3 dark:bg-muted bg-background dark:border-zinc-700"
              {...field}
              value={youtubeVideoUrl || field.value}
              onChange={(e) => {
                field.onChange(e);
                if (!e.target.value) {
                  setYoutubeVideoUrl(null);
                }
              }}
            />
          )}
          />
         
        <div className="flex flex-col sm:flex-row justify-between w-full">
       
        <div className="space-x-2 flex mt-2 sm:mt-0">
        <Button variant={"outline"} onClick={() => {
          setYoutubeVideoUrl(null);
          reset({ url: '' }); // Form değerini sıfırla
          }}>
          Reset
        </Button>
        <Button 
          type="submit" 
          disabled={videoUrl !== null}
          className={cn(
            "relative overflow-hidden",
            showCheck && "bg-green-500 hover:bg-green-600"
          )}
        >
          <span className={cn(
            "transition-transform duration-300",
            showCheck && "-translate-y-7"
          )}>
            Import
          </span>
          <Check 
            className={cn(
              "absolute left-1/2 -translate-x-1/2 transition-transform duration-300",
              showCheck ? "translate-y-0" : "translate-y-6"
            )}
            size={20}
          />
        </Button>
        </div>
        </div>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <hr className="w-full border-zinc-300 dark:border-zinc-700" />
        <span className="text-zinc-400">or</span>
        <hr className="w-full border-zinc-300 dark:border-zinc-700" />
      </div>

      {/* Drag & drop kısmı - 2/3 yükseklik */}
      <div className="h-2/3 max-h-80">
        <label
          htmlFor="video-upload"
          className={`relative ${youtubeVideoUrl ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} group h-full w-full flex flex-col items-center justify-center rounded-lg border border-dashed transition-all duration-300 
          ${video ? "border-none bg-muted overflow-hidden" : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 bg-white dark:bg-muted hover:bg-zinc-100 dark:hover:bg-muted/70"}`}
        >
          {video ? (
            <>
              <video
                src={videoUrl || ""}
                className="w-full h-[205px] object-contain"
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
              <FileVideo className="w-12 h-12 text-zinc-400" />
              <div className="text-center">
                <p className="text-zinc-400 font-medium">
                  {youtubeVideoUrl ? 
                    "Cannot upload video while URL is set" :
                    "Drag and drop your video here, or click to browse"
                  }
                </p>
                <p className="text-zinc-400 text-sm mt-1">
                  MP4, MOV, or WebM (max {maxGB / 1024}GB)
                </p>
                <p className="text-zinc-400 text-sm mt-1">
                  Max duration: {maxDuration / 60} minutes
                </p>
              </div>
            </div>
          )}
          <input
            ref={inputRef}
            id="video-upload"
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={!!youtubeVideoUrl}
          />
        </label>
      </div>
    </div>
  );
};

export default UploadClip;
