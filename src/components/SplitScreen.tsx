"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { useEffect, useRef, useState } from "react";
import { Loader2, FileVideo } from "lucide-react";
import { Button } from "./ui/button";
import { useFont, useGameplay, useLoading, useStep } from "@/lib/store";
import Loading from "./Loading";
import ChooseGameplay from "./ChooseGameplay";
import ChooseFont from "./ChooseFont";
import OutputVideo from "./Output";

interface VideoFile {
  file: File;
  preview: string;
  captions?: Caption[];
}

interface Caption {
  endTime: number;
  startTime: number;
  text: string;
}

type Step = {
  number: number;
  title: string;
};

export default function SplitScreen({ STEPS }: { STEPS: Step[] }) {
  // State management
  const [loaded, setLoaded] = useState(false);
  const [userVideo, setUserVideo] = useState<VideoFile | null>(null);
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const noCaptions = useFont((state) => state.noCaptions);
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const ffmpegRef = useRef(new FFmpeg());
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

  // FFmpeg initialization
  useEffect(() => {
    const loadFFmpeg = async () => {
      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
      const ffmpeg = ffmpegRef.current;

      ffmpeg.on("log", ({ message }) => {
        console.log("FFmpeg Log:", message);
        if (messageRef.current) {
          messageRef.current.innerHTML += message + "<br>";
        }
      });

      try {
        if (!ffmpeg.loaded) {
          await ffmpeg.load({
            coreURL: await toBlobURL(
              `${baseURL}/ffmpeg-core.js`,
              "text/javascript"
            ),
            wasmURL: await toBlobURL(
              `${baseURL}/ffmpeg-core.wasm`,
              "application/wasm"
            ),
          });
        }
        setLoaded(true);
      } catch (error) {
        console.error("FFmpeg loading error:", error);
        if (messageRef.current) {
          messageRef.current.innerHTML =
            "Failed to load video processing module. Please try again.";
        }
      }
    };

    loadFFmpeg();
  }, []);

  // Caption generation function
  const generateCaptions = async (videoFile: File): Promise<Caption[]> => {
    try {
      // Extract audio from video
      const audioContext = new AudioContext();
      const audioBuffer = await videoFile.arrayBuffer();
      const audioData = await audioContext.decodeAudioData(audioBuffer);

      // Convert to WAV
      const wavBlob = await audioBufferToWav(audioData);
      const audioFile = new File([wavBlob], "audio.wav", { type: "audio/wav" });

      // Send to appropriate API endpoint based on wordByWord setting
      const formData = new FormData();
      formData.append("audio", audioFile);

      const wordByWord = useFont.getState().wordByWord;
      const endpoint = wordByWord ? "/api/generate-words" : "/api/generate-captions";

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to generate captions");
      }

      const data = await response.json();
      console.log("data.captions: ", data.captions);
      return data.captions;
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

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const getVideoFileFromPath = async (path: string): Promise<File> => {
    const response = await fetch(path);
    const blob = await response.blob();
    return new File([blob], "gameplay.mp4", { type: "video/mp4" });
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

  // Core video processing function
  const mergeVideosWithCaptions = async () => {
    if (!userVideo?.file || !selectedGameplay || !selectedFont) {
      alert("Please complete all selections");
      return;
    }

    setLoading(true);
    const ffmpeg = ffmpegRef.current;

    try {
      console.log("Starting video merge...");
      const gameplayFile = await getVideoFileFromPath(selectedGameplay);

      // Get video durations
      const userDuration = await getVideoDuration(userVideo.file);
      const gameplayDuration = await getVideoDuration(gameplayFile);
      console.log("Video durations:", { userDuration, gameplayDuration });

      // Read video files as buffers
      const userBuffer = await readFileAsBuffer(userVideo.file);
      const gameplayBuffer = await readFileAsBuffer(gameplayFile);
      console.log("Video buffers read");

      // Load videos into FFmpeg
      await ffmpeg.writeFile("user.mp4", new Uint8Array(userBuffer));
      await ffmpeg.writeFile("gameplay.mp4", new Uint8Array(gameplayBuffer));

      let drawTextCommands = "";
      if (!noCaptions) {
        await ffmpeg.writeFile("arial_bold.ttf", await fetchFile("/arial_bold.TTF"));
        const captions = await generateCaptions(userVideo.file);
        
        const createDrawTextCommands = (captions: Caption[]) => {
          return captions
            .map((caption) => {
              return (
                `drawtext=fontfile=arial_bold.ttf:` +
                `text='${caption.text}':` +
                `fontsize=72:` +
                `fontcolor=white:` +
                `borderw=3:` +
                `bordercolor=black:` +
                `x=(w-text_w)/2:` +
                `y=(h/2)-25:` +
                `enable='between(t,${caption.startTime},${caption.endTime})'`
              );
            })
            .join(",");
        };

        drawTextCommands = createDrawTextCommands(
          captions.map((caption) => ({
            endTime: caption.endTime,
            startTime: caption.startTime,
            text: caption.text,
          }))
        );
      }

      ffmpeg.on("progress", ({ progress }) => {
        setProgress(Math.round(progress * 100));
      });

      console.log("İşlem başlıyor...");
      await ffmpeg.exec([
        "-i",
        "user.mp4",
        "-i",
        "gameplay.mp4",
        "-filter_complex",
        `[0:v]crop=1080:960:0:480,fps=30[v0];` + // fps=30 ekledik
          `[1:v]fps=30[v1];` + // gameplay fps'i de 30'a düşürüldü
          `[v0][v1]vstack[stacked];` +
          `${noCaptions ? "" : `[stacked]${drawTextCommands}[v]`}`,
        "-map",
        "[v]",
        "-map",
        "0:a",
        "-c:v",
        "libx264",
        "-c:a",
        "aac",
        "-preset",
        "ultrafast",
        "-crf",
        "28", // Kaliteyi biraz düşürdük, hız için
        "-maxrate",
        "4M", // Maksimum bit rate sınırı
        "-bufsize",
        "8M", // Buffer size
        "-movflags",
        "+faststart", // Web playback için optimize
        "-y",
        "output.mp4",
      ]);
      console.log("Videos merged");

      // Read and set output video
      const data = await ffmpeg.readFile("output.mp4");
      console.log("Output video read");

      if (outputVideo) {
        URL.revokeObjectURL(outputVideo);
      }

      const videoBlob = new Blob([data], { type: "video/mp4" });
      setOutputVideo(URL.createObjectURL(videoBlob));
      console.log("Process completed");
    } catch (error) {
      console.error("Video merge error:", error);
    } finally {
      nextStep();
      setLoading(false);
      setProgress(0); // Progress'i sıfırla
    }
  };

  const readFileAsBuffer = (file: File): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  };

  // Loading state
  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-10 w-10 animate-spin text-primary mt-72" />
      </div>
    );
  }

  // Main render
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
                  <p className="text-zinc-600 text-xs">
                    (Must be in 9:16 format)
                  </p>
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
