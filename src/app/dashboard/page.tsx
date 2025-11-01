"use client"

import Link from "next/link"
import React, { useState, useEffect } from "react"
import {
  ImageIcon,
  SplitSquareVertical,
  Speech,
  LetterText,
  BookOpen,
  Scissors,
  Music,
  ChevronLeft,
  ChevronRight,
  Video,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Projects from "@/components/Projects"
import WelcomeBack from "@/components/WelcomeBack"

const features = [
  {
    title: "Veo3 Video",
    description: "Generate high-quality videos with AI",
    url: "/dashboard/veo-video",
    icon: <Video className="w-8 h-8" />,
  },
  {
    title: "Voiceover Story",
    description: "Convert your text into dynamic video content",
    url: "/dashboard/voiceover-story",
    icon: <BookOpen className="w-8 h-8" />,
  },
  {
    title: "Smart Video Clipping",
    description: "Transform long videos into short-form content",
    url: "/dashboard/smart-video-clipping",
    icon: <Scissors className="w-8 h-8" />,
  },
  {
    title: "Split Screen",
    description: "Create dual-view videos for reactions",
    url: "/dashboard/split-screen",
    icon: <SplitSquareVertical className="w-8 h-8" />,
  },
  {
    title: "Auto Captions",
    description: "Add accurate captions automatically",
    url: "/dashboard/ai-auto-captions",
    icon: <LetterText className="w-8 h-8" />,
  },
  {
    title: "AI Voiceover",
    description: "Add professional voiceovers using AI",
    url: "/dashboard/ai-voiceover",
    icon: <Speech className="w-8 h-8" />,
  },
  {
    title: "Background Music",
    description: "Add background music to your videos",
    url: "/dashboard/background-music",
    icon: <Music className="w-8 h-8" />,
  },
  {
    title: "AI Images",
    description: "Generate custom images and thumbnails",
    url: "/dashboard/ai-images",
    icon: <ImageIcon className="w-8 h-8" />,
  },
]

function FeaturesCarousel() {
  const [startIndex, setStartIndex] = useState(0)

  // Items visible at once based on screen size - 4 on mobile, 6 on larger screens
  const [itemsVisible, setItemsVisible] = useState(6)
  
  // Update items visible based on screen size
  useEffect(() => {
    const updateItemsVisible = () => {
      if (window.innerWidth < 768) { // Mobile breakpoint
        setItemsVisible(3)
      } else {
        setItemsVisible(6)
      }
    }
    
    updateItemsVisible()
    window.addEventListener('resize', updateItemsVisible)
    
    return () => window.removeEventListener('resize', updateItemsVisible)
  }, [])

  // Reset startIndex when itemsVisible changes to prevent invalid states
  useEffect(() => {
    const maxStartIndex = Math.max(0, features.length - itemsVisible)
    if (startIndex > maxStartIndex) {
      setStartIndex(maxStartIndex)
    }
  }, [itemsVisible, startIndex])

  const totalItems = features.length
  const maxStartIndex = Math.max(0, totalItems - itemsVisible)
  const canScrollLeft = startIndex > 0
  const canScrollRight = startIndex < maxStartIndex && totalItems > itemsVisible

  const scrollLeft = () => {
    setStartIndex((prev) => Math.max(0, prev - 1))
  }

  const scrollRight = () => {
    setStartIndex((prev) => {
      return Math.min(maxStartIndex, prev + 1)
    })
  }
//
  return (
    <div className="relative mb-8">
      {/* Navigation Arrows */}
      {canScrollLeft && (
        <Button
          variant="outline"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-full -translate-x-4 z-10 h-10 rounded-full w-10 shadow-lg bg-background/80 backdrop-blur-sm hover:bg-background"
          onClick={scrollLeft}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}

      {canScrollRight && (
        <Button
          variant="outline"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-full translate-x-4 z-10 h-10 w-10 rounded-full shadow-lg bg-background/80 backdrop-blur-sm hover:bg-background"
          onClick={scrollRight}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}

      {/* Features Grid Container */}
      <div className="overflow-hidden">
        <div 
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${(startIndex * 100) / totalItems}%)`,
            width: `${totalItems * (100 / itemsVisible)}%`
          }}
        >
          {features.map((feature) => (
            <div 
              key={feature.url}
              className="flex-shrink-0"
              style={{ width: `${100 / totalItems}%` }}
            >
              <div className="px-2">
                <Link 
                  href={feature.url} 
                  className="flex flex-col gap-2 transition-colors group"
                >
                  <div className="flex items-center justify-center bg-sidebar aspect-square border group-hover:bg-zinc-100 dark:group-hover:bg-sidebar/80 duration-150 p-4 rounded-xl w-full">
                    <span className="text-primary transition-transform duration-150 group-hover:scale-110">{feature.icon}</span>
                  </div>
                  <h3 className="mx-auto text-xs text-center leading-tight">{feature.title}</h3>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Indicator */}
      {totalItems > itemsVisible && (
        <div className="flex justify-center mt-4 gap-1">
          {Array.from({ length: totalItems }).map((_, index) => (
            <div
              key={index}
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                index >= startIndex && index < startIndex + itemsVisible
                  ? "bg-primary" 
                  : "bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  return (
    <div className="p-4 sm:px-10 sm:py-5 min-h-[calc(100vh-70px)] w-full 2xl:w-4/6 mx-auto flex flex-col">
      <WelcomeBack />

      <FeaturesCarousel />

      <Projects />
    </div>
  )
}
