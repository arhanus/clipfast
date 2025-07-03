"use client"

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Music, Play, Pause, X, Volume2 } from 'lucide-react'
import { toast } from 'sonner'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'
import { useVideo } from '@/lib/store'

interface AddBackgroundMusicProps {
  onNext: (musicFile: File, startTime: number, endTime: number, volumeLevel: number) => void
  onCanNext?: (canNext: boolean) => void
  triggerNext?: boolean
}

const AddBackgroundMusic: React.FC<AddBackgroundMusicProps> = ({ onNext, onCanNext, triggerNext }) => {
  const [musicFile, setMusicFile] = useState<File | null>(null)
  const [musicUrl, setMusicUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [startTime, setStartTime] = useState(0)
  const [endTime, setEndTime] = useState(0)
  const [volumeLevel, setVolumeLevel] = useState(0.05) // Music volume (0-1)
  const [isDragging, setIsDragging] = useState<'selection' | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)

  // Get video data from store
  const video = useVideo((state) => state.videoFile)
  const videoUrl = useVideo((state) => state.videoUrl)
  const [videoDuration, setVideoDuration] = useState(0)

  // Get video duration when component mounts
  useEffect(() => {
    if (video) {
      const videoElement = document.createElement('video')
      const videoObjectUrl = URL.createObjectURL(video)
      videoElement.src = videoObjectUrl
      
      videoElement.addEventListener('loadedmetadata', () => {
        const duration = videoElement.duration
        setVideoDuration(duration)
        setEndTime(duration) // Set end time to video duration
        URL.revokeObjectURL(videoObjectUrl)
      })
    }
  }, [video])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file && file.type.startsWith('audio/')) {
      setMusicFile(file)
      const url = URL.createObjectURL(file)
      setMusicUrl(url)
      
      // Create audio element to get duration
      const audio = new Audio(url)
      audio.addEventListener('loadedmetadata', () => {
        const audioDuration = audio.duration
        setDuration(audioDuration)
        // Keep the video duration as selection length
        if (videoDuration > 0) {
          setEndTime(Math.min(videoDuration, audioDuration))
        }
      })
      
      toast.success('Music file uploaded successfully!')
    } else {
      toast.error('Please upload a valid audio file (MP3, WAV, etc.)')
    }
  }, [videoDuration])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.aac', '.ogg']
    },
    multiple: false
  })

  const togglePlayPause = () => {
    if (audioRef.current && videoRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        videoRef.current.pause()
      } else {
        // Sync both audio and video to start time
        audioRef.current.currentTime = startTime
        videoRef.current.currentTime = 0 // Video always starts from beginning
        
        // Set volumes
        audioRef.current.volume = volumeLevel
        videoRef.current.volume = 0.7 // Keep video audio at moderate level
        
        // Play both together
        Promise.all([
          audioRef.current.play(),
          videoRef.current.play()
        ]).catch(error => {
          console.error('Error playing audio/video:', error)
          toast.error('Error playing preview')
        })
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (audioRef.current && videoRef.current) {
      const current = audioRef.current.currentTime
      setCurrentTime(current)
      
      // Stop playback if reached end time
      if (current >= endTime) {
        audioRef.current.pause()
        videoRef.current.pause()
        setIsPlaying(false)
        audioRef.current.currentTime = startTime
        videoRef.current.currentTime = 0
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      const audioDuration = audioRef.current.duration
      setDuration(audioDuration)
      // Set end time to video duration or audio duration, whichever is smaller
      if (videoDuration > 0) {
        setEndTime(Math.min(videoDuration, audioDuration))
      }
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolumeLevel(newVolume)
    
    // Update audio volume in real time
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current || duration === 0 || isDragging) return
    
    const rect = timelineRef.current.getBoundingClientRect()
    const clickPosition = (e.clientX - rect.left) / rect.width
    const clickTime = clickPosition * duration
    
    // Move the selection window to clicked position
    const selectionDuration = endTime - startTime
    let newStartTime = Math.max(0, clickTime - selectionDuration / 2)
    let newEndTime = newStartTime + selectionDuration
    
    // Ensure we don't exceed audio duration
    if (newEndTime > duration) {
      newEndTime = duration
      newStartTime = Math.max(0, newEndTime - selectionDuration)
    }
    
    setStartTime(newStartTime)
    setEndTime(newEndTime)
  }

  const handleMouseDown = (type: 'selection') => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(type)
    
    // Stop playback when starting to drag the selection
    if (audioRef.current && videoRef.current && isPlaying) {
      audioRef.current.pause()
      videoRef.current.pause()
      setIsPlaying(false)
    }
    
    if (type === 'selection' && timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect()
      const clickPosition = (e.clientX - rect.left) / rect.width
      const clickTime = clickPosition * duration
      setDragOffset(clickTime - startTime)
    }
  }

  const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
    if (!isDragging || !timelineRef.current || duration === 0) return
    
    const rect = timelineRef.current.getBoundingClientRect()
    const position = (e.clientX - rect.left) / rect.width
    const time = Math.max(0, Math.min(duration, position * duration))
    
    if (isDragging === 'selection') {
      const selectionDuration = endTime - startTime
      let newStartTime = time - dragOffset
      let newEndTime = newStartTime + selectionDuration
      
      // Keep selection within bounds
      if (newStartTime < 0) {
        newStartTime = 0
        newEndTime = selectionDuration
      } else if (newEndTime > duration) {
        newEndTime = duration
        newStartTime = duration - selectionDuration
      }
      
      setStartTime(newStartTime)
      setEndTime(newEndTime)
    }
  }

  const handleMouseUp = () => {
    setIsDragging(null)
    setDragOffset(0)
  }

  // Add global mouse event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        handleMouseMove(e)
      }
      
      const handleGlobalMouseUp = () => {
        handleMouseUp()
      }

      document.addEventListener('mousemove', handleGlobalMouseMove)
      document.addEventListener('mouseup', handleGlobalMouseUp)

      return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove)
        document.removeEventListener('mouseup', handleGlobalMouseUp)
      }
    }
  }, [isDragging, dragOffset, startTime, endTime, duration])

  // Sync preview video with audio playback
  useEffect(() => {
    if (previewVideoRef.current) {
      if (isPlaying) {
        previewVideoRef.current.currentTime = 0
        previewVideoRef.current.play().catch(console.error)
      } else {
        previewVideoRef.current.pause()
        previewVideoRef.current.currentTime = 0
      }
    }
  }, [isPlaying])

  const clearMusic = () => {
    setMusicFile(null)
    setMusicUrl(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setStartTime(0)
    setEndTime(videoDuration)
  }

  // Update parent about whether next is possible
  useEffect(() => {
    if (onCanNext) {
      onCanNext(musicFile !== null && startTime < endTime)
    }
  }, [musicFile, startTime, endTime, onCanNext])

  // Handle external trigger to proceed
  useEffect(() => {
    if (triggerNext && musicFile && startTime < endTime) {
      onNext(musicFile, startTime, endTime, volumeLevel)
    } else if (triggerNext && (!musicFile || startTime >= endTime)) {
      toast.error('Please upload music and set valid time range')
    }
  }, [triggerNext, musicFile, startTime, endTime, volumeLevel, onNext])

  // Generate waveform bars for visual effect - more realistic and consistent
  const generateWaveformBars = () => {
    const bars = []
    const barCount = 150 // More bars for better coverage
    
    // Create a seed based on the music file name for consistency
    const seed = musicFile?.name ? musicFile.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0) : 12345
    
    // Simple seeded random function for consistency
    const seededRandom = (index: number) => {
      const x = Math.sin(seed + index) * 10000
      return x - Math.floor(x)
    }
    
    for (let i = 0; i < barCount; i++) {
      // Create more realistic waveform pattern
      const position = i / barCount
      
      // Simulate bass frequencies (lower frequencies = taller bars)
      const bassComponent = Math.sin(position * Math.PI * 2) * 0.3
      const midComponent = Math.sin(position * Math.PI * 8) * 0.2
      const highComponent = seededRandom(i) * 0.5
      
      // Combine components and normalize
      const amplitude = Math.abs(bassComponent + midComponent + highComponent)
      const height = Math.max(8, Math.min(48, amplitude * 60 + 12)) // Height between 8-48px
      
      bars.push(
        <div
          key={i}
          className="bg-gray-400 dark:bg-gray-500 rounded-sm flex-shrink-0"
          style={{
            width: '3px',
            height: `${height}px`,
            opacity: 0.8
          }}
        />
      )
    }
    return bars
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {!musicFile ? (
        /* Upload Area */
        <Card className="shadow-none border bg-sidebar">
          <CardContent className="p-8">
            <div
              {...getRootProps()}
              className={cn(
                "rounded-md p-12 text-center cursor-pointer bg-muted transition-all duration-200 border border-zinc-300 dark:border-zinc-700 border-dashed",
                isDragActive 
                  ? "bg-zinc-50 dark:bg-zinc-800/20 border-zinc-300 dark:border-zinc-700" 
                  : "hover:bg-zinc-200 dark:hover:bg-muted/80"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-orange-500 flex items-center justify-center">
                  <Music className="h-10 w-10 " />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">
                    {isDragActive ? "Drop your music here" : "Add music"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    Drag and drop or click to browse
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    MP3, WAV, M4A, AAC, OGG supported
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Music Controls - Instagram Style */
        <div className="bg-sidebar rounded-md overflow-hidden border">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMusic}
              className="bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <h3 className="text-lg font-semibold">Add music</h3>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>

          {/* Audio Element */}
          <audio
            ref={audioRef}
            src={musicUrl || undefined}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
          />

          {/* Hidden Video Element for Audio Sync */}
          <video
            ref={videoRef}
            src={videoUrl || undefined}
            style={{ display: 'none' }}
            onEnded={() => setIsPlaying(false)}
          />

          {/* Video Preview Section */}
          <div className="flex gap-4 p-6 border-b items-center justify-center">
            <div className="flex flex-col items-center gap-2">
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <video
                  ref={previewVideoRef}
                  src={videoUrl || undefined}
                  className="w-full h-48 object-contain bg-black rounded-lg"
                  muted={true}
                  loop={false}
                />
              </div>
            </div>
           
            </div>
            <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 mx-auto mb-4 rounded-md bg-gradient-to-br from-green-400 to-orange-500 flex items-center justify-center">
              <Music className="h-8 w-8" />
            </div>
            <h4 className="text-lg font-semibold truncate max-w-xs mx-auto">
              {musicFile.name.replace(/\.[^/.]+$/, "")}
            </h4>
            <p className="text-gray-400 text-sm mt-1">Audio Track</p>
            <p className="text-gray-400 text-xs mt-1">
              Selection Duration: {formatTime(videoDuration)} (Same as Video Duration)
            </p>
            </div>
          </div>

        

          {/* Volume Control */}
          <div className="p-6 border-b">
            <div className="flex items-center gap-4 max-w-md mx-auto">
              <Volume2 className="h-5 w-5 text-gray-400" />
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
                  Music Volume: {Math.round(volumeLevel * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volumeLevel}
                  onChange={handleVolumeChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 slider [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>
            </div>
            <p className="text-gray-400 text-xs text-center mt-2">
              Adjust the music volume relative to video audio
            </p>
          </div>

          {/* Waveform Timeline */}
          <div className="px-6 pb-6 py-6">
            <div
              ref={timelineRef}
              className="relative h-16 bg-zinc-200 border border-zinc-300 dark:bg-gray-800 rounded-lg overflow-hidden cursor-pointer"
              onClick={handleTimelineClick}
            >
              {/* Waveform visualization */}
              <div className="absolute inset-0 flex items-center justify-between gap-0 px-2">
                {generateWaveformBars()}
              </div>

              {/* Selection overlay - draggable */}
              <div
                className="absolute top-0 bottom-0 bg-gradient-to-r from-green-500 to-emerald-600 opacity-80 border-2 border-white cursor-move"
                style={{
                  left: `${(startTime / duration) * 100}%`,
                  width: `${((endTime - startTime) / duration) * 100}%`,
                }}
                onMouseDown={handleMouseDown('selection')}
              >
                {/* Start time indicator on green bar */}
                <div className="absolute left-1 top-1 text-xs text-white font-medium bg-black/50 px-1 rounded">
                  {formatTime(startTime)}
                </div>
                
                {/* End time indicator on green bar */}
                <div className="absolute right-1 top-1 text-xs text-white font-medium bg-black/50 px-1 rounded">
                  {formatTime(endTime)}
                </div>
              </div>

              {/* Current time indicator */}
              {isPlaying && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 z-20"
                  style={{ left: `${(currentTime / duration) * 100}%` }}
                />
              )}
            </div>

          </div>

          {/* Play controls */}
          <div className="flex items-center justify-center pb-6">
            <Button
              onClick={togglePlayPause}
              variant="ghost"
              size="lg"
              className="w-16 h-16 rounded-full bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 border"
            >
              {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AddBackgroundMusic 