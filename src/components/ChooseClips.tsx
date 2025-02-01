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
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {clips?.map((clip, index) => (
          <div 
            key={index}
            className="flex flex-col h-full border rounded-lg hover:bg-accent/5 transition-colors p-4"
          >
            {/* Video ve Açıklama Container */}
            <div className="flex gap-4 flex-1">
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
    </div>
  );
};

export default ChooseClips;