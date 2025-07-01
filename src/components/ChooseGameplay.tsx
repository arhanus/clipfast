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
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/fortnite-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/fortnite-1-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/fortnite-1.png"
  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/fortnite-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/fortnite-2-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/fortnite-2.png"
  },

  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/fortnite-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/fortnite-3-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/fortnite-3.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/fortnite-4.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/fortnite-4-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/fortnite-4.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/gta-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/gta-1-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/gta-1.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/gta-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/gta-2-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/gta-2.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/gta-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/gta-3-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/gta-3.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/subway-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/subway-1-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/subway-1.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/subway-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/subway-2-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/subway-2.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/minecraft-1.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-1-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-1.png"


  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/minecraft-2.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-2-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-2.png"

  },
  {
    gameplayUrl: "https://storage.googleapis.com/clipfast/gameplays/minecraft-3.mp4",
    previewUrl: "https://storage.googleapis.com/clipfast/gameplays/previews/minecraft-3-preview.mp4",
    image: "https://storage.googleapis.com/clipfast/gameplays/thumbnails/minecraft-3.png"
  },
];

interface VideoRefs {
  [key: number]: HTMLVideoElement | null;
}

const ChooseGameplay = () => {
  const setGameplayUrl = useGameplay((state) => state.setGameplayUrl);
  const gameplayUrl = useGameplay((state) => state.gameplayUrl);
  const videoRefs = useRef<VideoRefs>({});
  const playPromises = useRef<{ [key: number]: Promise<void> | null }>({});
  const [loadedVideos, setLoadedVideos] = useState<{ [key: number]: boolean }>({});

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

  const handleVideoLoad = (index: number) => {
    setLoadedVideos(prev => ({ ...prev, [index]: true }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto my-4 bg-sidebar border rounded-lg p-4">
      <label className="block text-xl font-medium mb-2">Choose Gameplay</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
        {GAMEPLAY_VIDEOS.map((video, index) => (
          <div key={index} className="relative">
            {!loadedVideos[index] && (
              <div className="absolute inset-0 w-full aspect-[9/8] rounded-xl overflow-hidden">
                <Image 
                  src={video.image} 
                  alt="thumbnail"
                  fill
                  className="object-cover"
                  priority={index < 4}
                />
              </div>
            )}
            <video
              ref={(el: HTMLVideoElement | null): void => {
                videoRefs.current[index] = el;
              }}
              src={video.previewUrl}
              onLoadedData={() => handleVideoLoad(index)}
              onClick={() => setGameplayUrl(video.gameplayUrl)}
              onMouseEnter={() => handleMouseEnter(index)}
              onMouseLeave={() => handleMouseLeave(index)}
              onContextMenu={handleContextMenu}
              controlsList="nodownload"
              disablePictureInPicture
              playsInline
              loop 
              muted
              className={`cursor-pointer w-full aspect-[9/8] object-cover border-4 rounded-xl transition-all ${
                video.gameplayUrl === gameplayUrl ? "border-primary" : ""
              } ${!loadedVideos[index] ? "invisible" : "visible"}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChooseGameplay;