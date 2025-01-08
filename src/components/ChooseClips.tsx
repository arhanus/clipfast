import { Button } from "./ui/button";
import { Download } from "lucide-react";

interface Clip {
  videoUrl: string;
  description: string;
  duration: number;
}

const downloadVideo = async (videoUrl: string) => {
  window.location.href = `http://localhost:8000/api/download-video?videoUrl=${encodeURIComponent(videoUrl)}`;
};

const ChooseClips = ({clips}: {clips: Clip[]}) => {

  return (
    <div className="w-11/12 lg:w-10/12 mx-auto">
      <div className="space-y-4">
        {clips?.map((clip, index) => (
          <div 
            key={index}
            className="flex items-center gap-6 p-4 border rounded-lg hover:bg-accent/5 transition-colors"
          >
            {/* Video Preview */}
            <div className="w-32 aspect-[9/16] bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0">
              <video
                src={clip.videoUrl}
                className="w-full h-full object-cover"
                controls={false}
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
              <p className="text-base text-foreground">{clip.description}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Duration: {Math.floor(clip.duration / 60)}:{(clip.duration % 60).toString().padStart(2, '0')}
              </p>
            </div>

            {/* Download Button */}
            <Button 
              onClick={() => downloadVideo(clip.videoUrl)}
              variant="outline" 
              size="icon"
              className="flex-shrink-0"
            >
              <Download/>
            </Button>
          </div>
        ))}

        {clips?.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            No clips available
          </div>
        )}
      </div>
    </div>
  );
};

export default ChooseClips;