// components/OutputVideo.tsx
import { Button } from "./ui/button";
import { Download } from "lucide-react";


interface OutputVideoProps {
  outputVideo: string | null;
}

export default function OutputVideo({ outputVideo }: OutputVideoProps) {
  const handleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!outputVideo) return;

    try {
      // Fetch video data as blob
      const response = await fetch(outputVideo);
      const blob = await response.blob();
      
      // Create object URL
      const url = window.URL.createObjectURL(blob);
      
      // Create temporary link
      const link = document.createElement('a');
      link.href = url;
      link.download = 'video.mp4';
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  if (!outputVideo) return null;

  return (
    <div className="mt-6 space-y-4 flex flex-col items-center justify-center">
      <video
        src={outputVideo}
        controls
        className="rounded-xl aspect-[9/16] w-80 border object-contain"
      />
      <Button
        onClick={handleDownload}
        className="w-80 flex items-center justify-center gap-2"
        type="button"
      >
        <Download className="h-4 w-4" />
        <span>Download Clip</span>
      </Button>
    </div>
  );
}