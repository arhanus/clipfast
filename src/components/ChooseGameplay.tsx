import { useGameplay } from "@/lib/store";
import { useRef } from "react";

const GAMEPLAY_VIDEOS = [
  "https://storage.googleapis.com/clipfast/gameplays/gta-1.mp4",
];

interface VideoRefs {
  [key: number]: HTMLVideoElement | null;
}

const ChooseGameplay = () => {
  const setGameplayUrl = useGameplay((state) => state.setGameplayUrl);
  const gameplayUrl = useGameplay((state) => state.gameplayUrl);
  const videoRefs = useRef<VideoRefs>({});
  const playPromises = useRef<{ [key: number]: Promise<void> | null }>({});

  const handleMouseEnter = async (index: number) => {
    const video = videoRefs.current[index];
    if (video) {
      try {
        playPromises.current[index] = video.play();
        await playPromises.current[index];
      } catch (error: unknown) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Video playback error:', error);
        }
      }
    }
  };

  const handleMouseLeave = async (index: number) => {
    const video = videoRefs.current[index];
    if (video) {
      try {
        // Önceki play Promise'ini bekle
        if (playPromises.current[index]) {
          await playPromises.current[index];
        }
        video.pause();
        video.currentTime = 0;
        playPromises.current[index] = null;
      } catch (error) {
        console.error('Video durdurma hatası:', error);
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <label className="block text-sm font-medium mb-2">Choose gameplay</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
        {GAMEPLAY_VIDEOS.map((video, index) => (
          <video
            key={index}
            ref={(el: HTMLVideoElement | null): void => {
              videoRefs.current[index] = el;
            }}
            src={video}
            onClick={() => setGameplayUrl(video)}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={() => handleMouseLeave(index)}
            onContextMenu={handleContextMenu}
            controlsList="nodownload"
            disablePictureInPicture
            playsInline
            loop 
            muted
            className={`cursor-pointer w-full aspect-[9/8] object-cover border-2 rounded-xl transition-all ${
              video == gameplayUrl && "border-primary"
            }`}
          ></video>
        ))}
      </div>
    </div>
  );
};

export default ChooseGameplay;