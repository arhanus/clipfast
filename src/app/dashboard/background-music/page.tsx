"use client"

import React, { useState, useRef, useEffect } from 'react'
import Stepper from '@/components/Stepper'
import { Step } from '@/lib/types'
import { VideoIcon, MusicIcon, DownloadIcon, FileVideo, X } from 'lucide-react'
import { useStep, useVideo, useLoading, useAuth, useMusic } from '@/lib/store'
import Output from '@/components/Output'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import AddBackgroundMusic from '@/components/AddBackgroundMusic'
import Loading from '@/components/Loading'
import api from '@/lib/axios'
import { uploadVideo } from '@/lib/client-functions'
import { toast } from 'sonner'
import { io } from 'socket.io-client'
import Coins from "@/components/Coins";

const STEPS: Step[] = [
    {
        number: 1,
        title: 'Upload Video',
        icon: <VideoIcon />,
    },
    {
        number: 2,
        title: 'Add Background Music',
        icon: <MusicIcon />,
    },
    {
        number: 3,
        title: 'Download Video',
        icon: <DownloadIcon />,
    }
]

// Simple video upload component with only drag and drop
const VideoUpload = ({ maxGB, maxDuration = 300 }: { maxGB: number; maxDuration?: number }) => {
    
    const video = useVideo((state) => state.videoFile)
    const setVideo = useVideo((state) => state.setVideoFile)
    const clearVideo = useVideo((state) => state.clearVideo)
    const isUploading = useLoading((state) => state.loading)
    const setIsUploading = useLoading((state) => state.setLoading)
    const setVideoUrl = useVideo((state) => state.setVideoUrl)
    const videoUrl = useVideo((state) => state.videoUrl)
    const inputRef = useRef<HTMLInputElement>(null)
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isUploading) return
        setIsUploading(true)

        const file = e.target.files?.[0]
        if (!file) {
            setIsUploading(false)
            return
        }

        // Clear previous video
        clearVideo()
        if (inputRef.current) inputRef.current.value = ""

        try {
            // File size check
            if (file.size > maxGB * 1024 * 1024) {
                toast(`File size must be less than ${maxGB}MB`)
                return
            }

            // Video duration check
            const videoElement = document.createElement("video")
            const objectUrl = URL.createObjectURL(file)
            videoElement.preload = "metadata"

            const cleanup = () => {
                if (videoElement) {
                    videoElement.pause()
                    videoElement.removeAttribute("src")
                    videoElement.load()
                    videoElement.remove()
                }
                URL.revokeObjectURL(objectUrl)
            }

            const duration = await new Promise<number>((resolve, reject) => {
                let hasResolved = false

                videoElement.onloadedmetadata = () => {
                    if (!hasResolved) {
                        hasResolved = true
                        const duration = videoElement.duration
                        cleanup()
                        resolve(duration)
                    }
                }

                videoElement.onerror = () => {
                    if (!hasResolved) {
                        hasResolved = true
                        cleanup()
                        reject("Error loading video")
                    }
                }

                setTimeout(() => {
                    if (!hasResolved) {
                        hasResolved = true
                        cleanup()
                        reject("Timeout loading video metadata")
                    }
                }, 2000)

                videoElement.src = objectUrl
            })

            // Duration check
            if (
                !Number.isFinite(duration) ||
                duration <= 0 ||
                Math.ceil(duration) > maxDuration
            ) {
                cleanup()
                clearVideo()
                if (inputRef.current) inputRef.current.value = ""
                toast(`Video duration must be less than ${maxDuration / 60} minutes`)
                return
            }

            // Set video after all checks pass
            setVideo(file)
            const url = URL.createObjectURL(file)
            setVideoUrl(url)
        } catch (error) {
            console.error("Error checking video duration:", error)
            toast("Could not verify video duration")
        } finally {
            setIsUploading(false)
        }
    }

    const handleClearVideo = (e: React.MouseEvent) => {
        e.preventDefault()
        clearVideo()
        if (inputRef.current) {
            inputRef.current.value = ""
        }
    }

    return (
        <div className="w-full max-w-7xl mx-auto bg-sidebar p-4 rounded-lg border">
            <h1 className="text-2xl font-bold mb-2">Upload Video</h1>
            <label
                htmlFor="video-upload"
                className={`relative cursor-pointer group h-80 w-full flex flex-col items-center justify-center rounded-lg border border-dashed transition-all duration-300 
                ${video ? "border-none bg-muted overflow-hidden" : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 bg-white dark:bg-muted hover:bg-zinc-100 dark:hover:bg-muted/70"}`}
            >
                {video ? (
                    <>
                        <video
                            src={videoUrl || ""}
                            className="w-full h-[300px] object-contain"
                            controls
                        />
                        <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={handleClearVideo}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-4 px-4 py-8">
                        <FileVideo className="w-12 h-12 text-zinc-400" />
                        <div className="text-center">
                            <p className="text-zinc-400 font-medium">
                                Drag and drop your video here, or click to browse
                            </p>
                            <p className="text-zinc-400 text-sm mt-1">
                                MP4, MOV, or WebM (max {maxGB / 1024}GB)
                            </p>
                            <p className="text-zinc-400 text-sm mt-1">
                                Max duration: {maxDuration / 60} minutes
                            </p>
                        </div>
                    </div>
                )}
                <input
                    ref={inputRef}
                    id="video-upload"
                    type="file"
                    accept="video/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </label>
        </div>
    )
}

const AddBackgroundMusicPage = () => {
    const currentStep = useStep((state) => state.step)
    const nextStep = useStep((state) => state.nextStep)
    const prevStep = useStep((state) => state.prevStep)
    const resetStep = useStep((state) => state.reset)
    const loading = useLoading((state) => state.loading)
    const clearVideo = useVideo((state) => state.clearVideo)
    const setLoading = useLoading((state) => state.setLoading)
    const progress = useLoading((state) => state.progress)
    const status = useLoading((state) => state.status)
    const setProgress = useLoading((state) => state.setProgress)
    const setStatus = useLoading((state) => state.setStatus)
    const [outputVideo, setOutputVideo] = useState<string | null>(null)
    const router = useRouter()
    const { user } = useAuth()
    const video = useVideo((state) => state.videoFile)
    const { musicFile, startTime, endTime, volumeLevel, setMusicFile, setStartTime, setEndTime, setVolumeLevel} = useMusic()

    useEffect(() => {
        resetStep();
        clearVideo();
        setMusicFile(null);
        setStartTime(0);
        setEndTime(0);
        setVolumeLevel(0);
      }, []);

    const handleAddMusic = async (musicFile: File, startTime: number, endTime: number, volumeLevel: number) => {
        // Credit kontrolü - Background Music için 10 kredi gerekli
        if (!user || user.credits < 10) {
            toast.error("Insufficient credits! You need 10 credits to add background music.");
            return;
        }

        setLoading(true);
        setProgress(0);
        setStatus("Starting process...");

        if (!video) {
            toast.error('Please upload a video first')
            return
        }

        try {
            setLoading(true)
            setProgress(0)
            setStatus('Uploading music and processing video...')

            console.log('Starting music upload...', musicFile.name)
            console.log('Volume level:', volumeLevel)

            // Upload music file
            const musicUploadResult = await uploadVideo(musicFile, 'temp')
            console.log('Music upload result:', musicUploadResult)
            
            if (!musicUploadResult || !musicUploadResult.url) {
                throw new Error('Failed to upload music file')
            }
            
            // Always upload video file to GCS (don't use blob URL)
            let processVideoUrl = null
            
            if (video) {
                console.log('Uploading video file to GCS...', video.name)
                setStatus('Uploading video file...')
                const videoUploadResult = await uploadVideo(video, 'temp')
                console.log('Video upload result:', videoUploadResult)
                
                if (!videoUploadResult || !videoUploadResult.url) {
                    throw new Error('Failed to upload video file')
                }
                
                processVideoUrl = videoUploadResult.url
            }

            if (!processVideoUrl) {
                throw new Error('Failed to get video URL')
            }

            console.log('Sending to backend:', {
                videoUrl: processVideoUrl,
                musicUrl: musicUploadResult.url,
                startTime,
                endTime,
                volumeLevel
            })

            setStatus('Processing video with background music...')

            // Call API to add background music - now returns processId
            const response = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/add-background-music`, {
                videoUrl: processVideoUrl,
                musicUrl: musicUploadResult.url,
                startTime,
                endTime,
                volumeLevel
            }, {
                withCredentials: true
            })

            console.log('Backend response:', response.data)

            if (response.data.success && response.data.processId) {
                // Connect to socket for realtime updates with better configuration
                const socket = io(process.env.NEXT_PUBLIC_API_URL!, {
                    withCredentials: true,
                    transports: ['websocket', 'polling'], // Try websocket first, fallback to polling
                    timeout: 20000, // 20 seconds timeout
                    reconnection: true,
                    reconnectionDelay: 1000,
                    reconnectionAttempts: 5,
                    forceNew: true // Force a new connection
                })

                let isCompleted = false

                // Listen for successful connection
                socket.on('connect', () => {
                    console.log('Socket connected successfully')
                    setStatus('Connected to server, processing video...')
                })

                // Listen for progress updates
                socket.on(`progress-${response.data.processId}`, (data: { progress: number; status: string; videoUrl?: string }) => {
                    console.log('Progress update:', data)
                    setProgress(data.progress)
                    setStatus(data.status)
                    
                    // Check if process is completed (progress 100 and has videoUrl)
                    if (data.progress === 100 && data.videoUrl && data.status.includes('Completed')) {
                        console.log('Process completed via progress event:', data)
                        if (isCompleted) return // Prevent duplicate handling
                        isCompleted = true
                        
                        socket.disconnect()
                        setLoading(false)
                        setOutputVideo(data.videoUrl)
                        nextStep()
                    }
                })

                // Listen for completion (backup event)
                socket.on(`complete-${response.data.processId}`, (data: { videoUrl: string; success: boolean; error?: string }) => {
                    console.log('Process complete via complete event:', data)
                    if (isCompleted) return // Prevent duplicate handling
                    isCompleted = true
                    
                    socket.disconnect()
                    setLoading(false)
                    
                    if (data.success && data.videoUrl) {
                        setOutputVideo(data.videoUrl)
                        nextStep()
                    } else {
                        throw new Error(data.error || 'Processing failed')
                    }
                })

                // Listen for errors
                socket.on(`error-${response.data.processId}`, (data: { error: string }) => {
                    console.error('Process error:', data)
                    if (isCompleted) return
                    isCompleted = true
                    
                    socket.disconnect()
                    toast.error(`Processing failed: ${data.error}`)
                    setLoading(false)
                })

                // Handle socket connection errors with better error handling
                socket.on('connect_error', (error) => {
                    console.error('Socket connection error:', error)
                    // Don't immediately fail - let it try to reconnect
                    setStatus('Connection error, trying to reconnect...')
                })

                // Handle disconnection
                socket.on('disconnect', (reason) => {
                    console.log('Socket disconnected:', reason)
                    if (!isCompleted) {
                        if (reason === 'io server disconnect') {
                            // Server disconnected, try to reconnect
                            socket.connect()
                        }
                        setStatus('Connection lost, trying to reconnect...')
                    }
                })

                // Handle reconnection
                socket.on('reconnect', (attemptNumber) => {
                    console.log('Socket reconnected after', attemptNumber, 'attempts')
                    setStatus('Reconnected to server, continuing process...')
                })

                // Handle failed reconnection
                socket.on('reconnect_failed', () => {
                    console.error('Failed to reconnect to socket')
                    if (!isCompleted) {
                        isCompleted = true
                        socket.disconnect()
                        toast.error('Connection failed. The video is still being processed in the background. Please check back later.')
                        setLoading(false)
                    }
                })

                // Cleanup function for component unmount
                const cleanup = () => {
                    if (!isCompleted) {
                        socket.disconnect()
                    }
                }

                // Set a fallback timeout in case socket events fail
                const fallbackTimeout = setTimeout(() => {
                    if (!isCompleted) {
                        console.log('Fallback timeout triggered')
                        isCompleted = true
                        socket.disconnect()
                        toast.error('Processing is taking longer than expected. Please check your videos page later.')
                        setLoading(false)
                    }
                }, 300000) // 5 minutes timeout

                // Clear timeout on completion
                socket.on(`complete-${response.data.processId}`, () => {
                    clearTimeout(fallbackTimeout)
                })

                socket.on(`error-${response.data.processId}`, () => {
                    clearTimeout(fallbackTimeout)
                })

                // Add cleanup to window beforeunload
                if (typeof window !== 'undefined') {
                    window.addEventListener('beforeunload', cleanup)
                    // Clean up the event listener when component unmounts
                    return () => {
                        window.removeEventListener('beforeunload', cleanup)
                        clearTimeout(fallbackTimeout)
                        cleanup()
                    }
                }

            } else {
                throw new Error('No process ID received from backend')
            }

        } catch (error) {
            console.error('Error adding background music:', error)
            toast.error(`An error occurred while adding background music: ${error instanceof Error ? error.message : 'Unknown error'}`)
            setLoading(false)
        }
    }

    const handleNext = () => {
        if (currentStep === 1 && video) {
            nextStep()
        } else if (currentStep === 2) {
            if (musicFile) {
                handleAddMusic(musicFile, startTime, endTime, volumeLevel)
            } else {
                toast.error('Please upload a music file first')
                return
            }
           
        }
    }

    const handleBack = () => {
        if (currentStep === 1) {
            router.push('/dashboard')
        } else if (currentStep > 1) {
            prevStep()
        }
    }

    if (loading) {
        return <Loading progress={progress} status={status} />
    }

    return (
        <div className='flex flex-col gap-4 w-full px-4 min-h-[calc(100vh-70px)]'>
            <Stepper currentStep={currentStep} STEPS={STEPS} />
            
            <div>
                {currentStep === 1 && <VideoUpload maxGB={512} maxDuration={300} />}
                {currentStep === 2 && (
                    <AddBackgroundMusic/>
                )}

                {currentStep === 3 && (
                    <Output outputVideo={outputVideo} />
                )}

                <div className="flex justify-between w-full max-w-7xl mx-auto border bg-sidebar p-4 rounded-lg my-4">
                    <Button
                        variant="outline"
                        onClick={handleBack}
                        disabled={loading}
                        className="w-40 h-11"
                    >
                        Back
                    </Button>
                    {currentStep < 3 && (
                        <Button
                            onClick={handleNext}
                            disabled={loading || (currentStep === 1 && !video)}
                            className="ml-auto w-40 h-11"
                        >
                            {currentStep === 2 ? (
                                <span className="flex items-center gap-4">
                                    Generate <span className='flex items-center gap-1'><Coins size={20} />10</span>
                                </span>
                            ) : (
                                "Next"
                            )}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AddBackgroundMusicPage