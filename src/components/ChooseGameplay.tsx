"use client"
import { useGameplay } from "@/lib/store";
import { useRef, useState } from "react";
import Image from "next/image";

interface GameplayVideo {
  publicUrl: string;
  gameplayUrl: string;
  previewUrl: string;
  image: string;
  duration: string;
}

const GAMEPLAY_VIDEOS: GameplayVideo[] = [
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/slime-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/slime-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/slime-1?v=2",
    duration: "1:54"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/slime-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/slime-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/slime-2?v=2",
    duration: "1:14"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/slime-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/slime-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/slime-3?v=2",
    duration: "1:23"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/soap-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/soap-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/soap-1",
    duration: "1:05"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/soap-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/soap-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/soap-2",
    duration: "1:07"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/soap-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/soap-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/soap-3",
    duration: "1:04"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/minecraft-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/minecraft-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/minecraft-1",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/minecraft-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/minecraft-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/minecraft-2",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/minecraft-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/minecraft-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/minecraft-3",
    duration: "4:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/subway-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/subway-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/subway-1?v=2",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/subway-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/subway-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/subway-2?v=2",
    duration: "3:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/subway-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/subway-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/subway-3?v=2",
    duration: "3:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/truck-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/truck-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/truck-1?v=2",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/truck-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/truck-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/truck-2?v=2",
    duration: "1:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/truck-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/truck-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/truck-3?v=2",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/trackmania-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/trackmania-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/trackmania-1?v=2",
    duration: "1:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/trackmania-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/trackmania-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/trackmania-2?v=2",
    duration: "1:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-3.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/trackmania-3.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/trackmania-3.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/trackmania-3?v=2",
    duration: "1:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/mario-1.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/mario-1.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/mario-1.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/mario-1?v=2",
    duration: "2:00"
  },
  {
    publicUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/mario-2.mp4",
    gameplayUrl: "https://cdn.clipfast.ai/gameplays/videos/mario-2.mp4",
    previewUrl: "https://cdn.clipfast.ai/gameplays/previews/mario-2.gif?v=2",
    image: "https://cdn.clipfast.ai/gameplays/thumbnails/mario-2?v=2",
    duration: "3:00"
  },
];
interface ImageRefs {
  [key: number]: HTMLImageElement | null;
}

const ChooseGameplay = () => {
  const setPublicUrl = useGameplay((state) => state.setPublicUrl);
  const publicUrl = useGameplay((state) => state.publicUrl);
  const imageRefs = useRef<ImageRefs>({});
  const [hoveredVideo, setHoveredVideo] = useState<number | null>(null);

  const handleMouseEnter = (index: number) => {
    setHoveredVideo(index);
  };

  const handleMouseLeave = () => {
    setHoveredVideo(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto my-4 bg-sidebar border rounded-lg p-4">
      <label className="block text-xl font-medium mb-2">Choose Gameplay</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
        {GAMEPLAY_VIDEOS.map((video, index) => (
          <div 
            key={index} 
            className={`relative w-full aspect-[9/8] rounded-xl overflow-hidden cursor-pointer border-4 ${
              video.publicUrl === publicUrl ? "border-primary" : ""
            }`}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            onClick={() => setPublicUrl(video.publicUrl)}
          >
            {/* Thumbnail Image - Always visible */}
            <div className={`absolute inset-0 transition-opacity duration-300 ${
              hoveredVideo === index ? 'opacity-0' : 'opacity-100'
            } z-10`}>
              <Image 
                src={video.image} 
                alt="thumbnail"
                fill
                className="object-cover pointer-events-none"
                priority={index < 4}
                
              />
              <div className="absolute bottom-0 m-2 py-1 px-2 rounded-md bg-black bg-opacity-50 text-white">
                {video.duration}
              </div>
            </div>
            
            {/* Preview GIF - Shows on hover */}
            <div className={`absolute inset-0 transition-opacity duration-300 ${
              hoveredVideo === index ? 'opacity-100' : 'opacity-0'
            } z-5`}>
              <Image
                ref={(el: HTMLImageElement | null): void => {
                  imageRefs.current[index] = el;
                }}
                width={100}
                height={100}
                src={video.previewUrl}
                alt="preview"
                className={`w-full h-full object-cover rounded-lg `}
              />
            </div>
            
            {/* Selection border overlay */}
            {video.publicUrl === publicUrl && (
              <div className="absolute inset-0 rounded-xl pointer-events-none z-20" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChooseGameplay;