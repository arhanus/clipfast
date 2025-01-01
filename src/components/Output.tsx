// components/OutputVideo.tsx
import { Button } from "./ui/button";
import { Download } from "lucide-react";
interface OutputVideoProps {
  outputVideo: string | null;
}

export default function OutputVideo({ outputVideo }: OutputVideoProps) {
  if (!outputVideo) return null;

  return (
    <div className="mt-6 space-y-4 flex flex-col items-center justify-center">
      <video
        src={outputVideo}
        controls
        className="rounded-xl aspect-[9/16] w-80 border object-cover"
      />
      <Button asChild>
        <a href={outputVideo} download="merged-video.mp4" className="w-80">
        <Download/>
          Download Clip
        </a>
      </Button>
    </div>
  );
}