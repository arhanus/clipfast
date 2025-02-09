import { Button } from "./ui/button";
import { Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface Clip {
  videoUrl: string;
  description: string;
  duration: number;
}

const downloadVideo = async (videoUrl: string) => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/download-video?videoUrl=${encodeURIComponent(videoUrl)}`, {
      credentials: 'include'
    });
    
    if (!response.ok) throw new Error('Download failed');
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clip.mp4';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download error:', error);
    toast({
      title: "Error",
      description: "Failed to download video",
      variant: "destructive"
    });
  }
};

const ChooseClips = ({clips}: {clips: Clip[]}) => {
  const [selectedClip, setSelectedClip] = useState<string | null>(null);

  return (
    <div className="w-11/12 lg:w-10/12 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {clips?.map((clip, index) => (
          <div 
            key={index}
            className="flex flex-col h-full border rounded-lg hover:bg-accent/5 transition-colors p-4"
          >
            {/* Video ve Açıklama Container */}
            <div className="flex gap-4 flex-1">
              {/* Video Preview */}
              <div 
                className="w-32 aspect-[9/16] bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                onClick={() => setSelectedClip(clip.videoUrl)}
              >
                <video
                  src={clip.videoUrl}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  onMouseEnter={(e) => e.currentTarget.play()}
                  onMouseLeave={(e) => {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }}
                />
              </div>

              {/* Description */}
              <div className="flex-grow">
                <div className="max-h-[200px] overflow-y-auto pr-2">
                  <p className="text-base text-foreground whitespace-pre-wrap break-words">
                    {clip.description}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Duration: {Math.floor(clip.duration / 60)}:{(clip.duration % 60).toFixed(0)}
                </p>
              </div>
            </div>

            {/* Download Button */}
            <Button 
              onClick={() => downloadVideo(clip.videoUrl)}
              className="w-full mt-4"
            >
              <span className="text-sm mr-2">Download</span>
              <Download size={16}/>
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedClip} onOpenChange={() => setSelectedClip(null)}>
        <DialogContent className="max-w-[90vw] h-auto p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Video Preview</DialogTitle>
          </DialogHeader>
          <div className="relative w-full max-w-[500px] mx-auto overflow-hidden">
            <video
              src={selectedClip || ''}
              className="w-full h-auto object-contain"
              controls
              autoPlay
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChooseClips;