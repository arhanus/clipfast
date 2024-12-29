"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, FileVideo } from "lucide-react";
import { Button } from "./ui/button";
import { useFont, useGameplay, useLoading, useStep } from "@/lib/store";
import Loading from "./Loading";
import ChooseGameplay from "./ChooseGameplay";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";
import { Step, VideoFile, Caption } from "@/lib/types";

export default function SplitScreen({ STEPS }: { STEPS: Step[] }) {
  // State management
  const [userVideo, setUserVideo] = useState<VideoFile | null>(null);
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const noCaptions = useFont((state) => state.noCaptions);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLParagraphElement | null>(null);

  // Global state from store
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const selectedGameplay = useGameplay((state) => state.gameplayUrl);
  const selectedFont = useFont((state) => state.fontStyle);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);

  const resetStep = useStep((state) => state.reset);
  const resetGameplay = useGameplay((state) => state.reset);
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  // Cleanup on unmount
  useEffect(() => {
    setUserVideo(null);
    setOutputVideo(null);
    resetStep();
    resetGameplay();

    return () => {
      if (userVideo?.preview) {
        URL.revokeObjectURL(userVideo.preview);
      }
      if (outputVideo) {
        URL.revokeObjectURL(outputVideo);
      }
    };
  }, []);

  const generateCaptions = async (videoFile: File): Promise<Caption[]> => {
    try {
      // Extract audio from video
      const audioContext = new AudioContext();
      const audioBuffer = await videoFile.arrayBuffer();
      const audioData = await audioContext.decodeAudioData(audioBuffer);

    // Convert to WAV and base64
      const wavBlob = await audioBufferToWav(audioData);
    const base64Audio = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(wavBlob);
    });

    const wordByWord = useFont.getState().wordByWord;
    const endpoint = wordByWord ? "/api/generate-words" : "/api/generate-captions";
    // Send to our backend API
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        audio: base64Audio
      })
    });

      const data = await response.json();
    return data.captions || [];
    } catch (err) {
      console.error("Error generating captions:", err);
      return [];
    }
  };

  // Audio processing helpers
  const audioBufferToWav = async (buffer: AudioBuffer): Promise<Blob> => {
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length * numberOfChannels * 2;
    const outputBuffer = new ArrayBuffer(44 + length);
    const view = new DataView(outputBuffer);
    const channels = [];
    let offset = 0;
    let pos = 0;

    // Write WAV header
    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + length, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * 2 * numberOfChannels, true);
    view.setUint16(32, numberOfChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, length, true);

    // Write audio data
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    offset = 44;
    while (pos < buffer.length) {
      for (let i = 0; i < numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][pos]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(offset, sample, true);
        offset += 2;
      }
      pos++;
    }

    return new Blob([outputBuffer], { type: "audio/wav" });
  };

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  // Video handling functions
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (userVideo?.preview) {
      URL.revokeObjectURL(userVideo.preview);
    }

    try {
      const preview = URL.createObjectURL(file);
      setUserVideo({ file, preview });
    } catch (error) {
      console.error("Error handling video upload:", error);
      if (messageRef.current) {
        messageRef.current.innerHTML =
          "Error uploading video. Please try again.";
      }
    }
  };

  // Navigation functions
  const goNextStep = () => {
    if (currentStep < STEPS.length) {
      nextStep();
    }
  };

  const goPrevStep = () => {
    if (currentStep > 1) {
      prevStep();
    }
  };

  const mergeVideosWithCaptions = async () => {
    if (!userVideo?.file || !selectedGameplay || !selectedFont) {
      alert("Please complete all selections");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      console.log("Starting video merge...");
      let captions: Caption[] = [];
      if(!noCaptions){
        captions = await generateCaptions(userVideo.file);
      }

      const base64Video = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Failed to read video file"));
        reader.readAsDataURL(userVideo.file);
      });

      console.log("Sending request to server...");
      const response = await fetch(`${API_URL}/api/split-screen`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          userVideo: base64Video,
          gameplayUrl: selectedGameplay,
          captions: captions
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // API'den gelen JSON yanıtını al
      const result = await response.json();
      console.log("API Response:", result);

      if (!result.success || !result.video) {
        throw new Error(result.error || 'Failed to process video');
      }

      // Base64 video verisini URL'e çevir
      if (outputVideo) {
        URL.revokeObjectURL(outputVideo);
      }

      // Base64'ten Blob'a çevir
      const byteString = atob(result.video.split(',')[1]);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }

      const videoBlob = new Blob([ab], { type: 'video/mp4' });
      const videoUrl = URL.createObjectURL(videoBlob);
      
      console.log("Video URL created:", videoUrl);
      setOutputVideo(videoUrl);
      nextStep();

    } catch (error) {
      console.error("Video merge error:", error);
      if (messageRef.current) {
        messageRef.current.innerHTML = error instanceof Error ? error.message : "Error processing video";
      }
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <div className="w-full mt-20" suppressHydrationWarning>
      {loading ? (
        <Loading text={"Processing the clip..."} progress={progress} />
      ) : (
        <div>
          {/* Step 1: Video Upload */}
          {currentStep === 1 && (
            <div className="flex items-center justify-center">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border w-80 sm:w-72 lg:w-80 aspect-[9/16] cursor-pointer hover:border-primary duration-150 flex flex-col items-center justify-center rounded-xl"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={handleVideoUpload}
                  />
                  <FileVideo color="gray" />
                  <p className="text-zinc-600 text-xs">Upload Clip</p>
                  
                </div>

                {userVideo && (
                  <video
                    src={userVideo.preview}
                    controls
                    className="border rounded-xl w-80 sm:w-72 lg:w-80 aspect-[9/16] object-cover"
                  />
                )}
              </div>
            </div>
          )}

          {/* Step 2: Gameplay Selection */}
          {currentStep === 2 && <ChooseGameplay />}

          {/* Step 3: Font Selection */}
          {currentStep === 3 && <ChooseFont />}

          {/* Step 4: Output Display */}
          {currentStep === 4 && <OutputVideo outputVideo={outputVideo} />}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 w-full">
            {currentStep > 1 && (
              <Button onClick={goPrevStep} variant={"outline"}>
                Back
              </Button>
            )}
            {currentStep < STEPS.length - 1 ? (
              <Button
                onClick={goNextStep}
                disabled={
                  (currentStep === 1 && !userVideo) ||
                  (currentStep === 2 && !selectedGameplay) ||
                  (currentStep === 3 && !selectedFont)
                }
                className={`${
                  currentStep !== 1 ? "ml-auto w-32" : "mx-auto w-48"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                Next
              </Button>
            ) : currentStep === STEPS.length - 1 ? (
              <Button
                onClick={mergeVideosWithCaptions}
                disabled={
                  loading || !userVideo || !selectedGameplay || !selectedFont
                }
                className="ml-auto"
              >
                {loading ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  "Generate Clip"
                )}
              </Button>
            ) : null}
          </div>

          <p ref={messageRef} className="text-sm text-gray-600"></p>
        </div>
      )}
    </div>
  );
}