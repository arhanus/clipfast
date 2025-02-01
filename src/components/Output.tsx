// components/OutputVideo.tsx
import { Button } from "./ui/button";
import { Download } from "lucide-react";
import { useEffect, useRef } from "react";
import axios from "axios";

interface OutputVideoProps {
  outputVideo: string | null;
}

export default function OutputVideo({ outputVideo }: OutputVideoProps) {
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    return () => {
      if (outputVideo) {
        const fileName = outputVideo.split('/').pop();
        if (fileName) {
          console.log("FİLENAME:", fileName);
          axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/delete-video`, {
            data: { filePath: 'shorts/' + fileName }
          }).catch(error => {
            console.error('Error deleting video:', error);
          });
        }
      }
    };
  }, [outputVideo]);

  if (!outputVideo) return null;

  return (
    <div className="mt-6 space-y-4 flex flex-col items-center justify-center">
      <video
        src={outputVideo}
        controls
        className="rounded-xl aspect-[9/16] w-80 border object-contain"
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