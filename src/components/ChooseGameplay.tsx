"use client"
import { useGameplay } from "@/lib/store";
import { useRef, useState } from "react";
import Image from "next/image";

interface GameplayVideo {
  gameplayUrl: string;
  previewUrl: string;
  image: string;
}

const GAMEPLAY_VIDEOS: GameplayVideo[] = [
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/slime-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/slime-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/slime-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/slime-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/slime-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/slime-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/slime-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/soap-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/soap-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/soap-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/soap-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/soap-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/soap-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/soap-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/minecraft-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/subway-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/subway-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/subway-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/subway-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/subway-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/subway-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/subway-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/truck-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/truck-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/truck-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/truck-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/truck-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/truck-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/truck-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/trackmania-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/trackmania-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/trackmania-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/trackmania-2?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/trackmania-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/trackmania-3.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/trackmania-3?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/mario-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/mario-1.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/mario-1?v=2"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/videos/mario-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/mario-2.gif?v=2",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/mario-2?v=2"
  },
];

interface ImageRefs {
  [key: number]: HTMLImageElement | null;
}

const ChooseGameplay = () => {
  const setGameplayUrl = useGameplay((state) => state.setGameplayUrl);
  const gameplayUrl = useGameplay((state) => state.gameplayUrl);
  const imageRefs = useRef<ImageRefs>({});
  const [loadedImages, setLoadedImages] = useState<{ [key: number]: boolean }>({});
  const [hoveredVideo, setHoveredVideo] = useState<number | null>(null);

  const handleMouseEnter = async (index: number) => {
    console.log('Mouse enter for index:', index, 'Image loaded:', loadedImages[index]);
    setHoveredVideo(index);
  };

  const handleMouseLeave = async (index: number) => {
    console.log('Mouse leave for index:', index);
    setHoveredVideo(null);
  };

  const handleImageLoad = (index: number) => {
    console.log('Preview image loaded for index:', index);
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto my-4 bg-sidebar border rounded-lg p-4">
      <label className="block text-xl font-medium mb-2">Choose Gameplay</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
        {GAMEPLAY_VIDEOS.map((video, index) => (
          <div 
            key={index} 
            className={`relative w-full aspect-[9/8] rounded-xl overflow-hidden cursor-pointer border-4 ${
              video.gameplayUrl === gameplayUrl ? "border-primary" : ""
            }`}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={() => handleMouseLeave(index)}
            onClick={() => setGameplayUrl(video.gameplayUrl)}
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
                onLoad={() => handleImageLoad(index)}
                className={`w-full h-full object-cover rounded-lg `}
              />
            </div>
            
            {/* Selection border overlay */}
            {video.gameplayUrl === gameplayUrl && (
              <div className="absolute inset-0 rounded-xl pointer-events-none z-20" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChooseGameplay;