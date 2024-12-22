import { useGameplay } from "@/lib/store";
import React, { useRef } from "react";

const GAMEPLAY_VIDEOS = [
  "https://tqsbllqyqvhhfbmxqlvx.supabase.co/storage/v1/object/public/gameplays/minecraft-1.mp4?t=2024-12-21T19%3A37%3A02.157Z",
];

interface VideoRefs {
  [key: number]: HTMLVideoElement | null;
}

const ChooseGameplay = () => {
  const setGameplayUrl = useGameplay((state) => state.setGameplayUrl);
  const gameplayUrl = useGameplay((state) => state.gameplayUrl);
  const videoRefs = useRef<VideoRefs>({});

  const handleMouseEnter = (index: number) => {
    if (videoRefs.current[index]) {
      videoRefs.current[index]?.play();
    }
  };

  const handleMouseLeave = (index: number) => {
    if (videoRefs.current[index]) {
      videoRefs.current[index]?.pause();
      videoRefs.current[index]!.currentTime = 0;
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">Choose gameplay</label>
      <div className="grid grid-cols-3 gap-2">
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
            loop 
            muted
            className={`cursor-pointer w-56 aspect-[9/16] object-cover border-2 rounded-xl transition-all ${
              video == gameplayUrl && "border-primary"
            }`}
          ></video>
        ))}
      </div>
    </div>
  );
};

export default ChooseGameplay;