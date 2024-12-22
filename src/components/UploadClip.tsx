"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";
import { useEffect, useRef, useState } from "react";
import { Loader2, FileVideo } from "lucide-react";
import { Button } from "./ui/button";
import { useFont, useGameplay, useLoading, useStep } from "@/lib/store";
import ChooseGameplay from "./ChooseGameplay";
import FontSelection from "./ChooseFont";
import OutputVideo from "./Output";
import Loading from "./Loading";

interface VideoFile {
  file: File;
  preview: string;
}

type Step = {
  number: number;  
  title: string;
};

export default function UploadClip({STEPS} : {STEPS: Step[]}) {
  const [loaded, setLoaded] = useState(false);
  const [userVideo, setUserVideo] = useState<VideoFile | null>(null);
  const [outputVideo, setOutputVideo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const ffmpegRef = useRef(new FFmpeg());
  const messageRef = useRef<HTMLParagraphElement | null>(null);

  const currentStep = useStep((state) => state.step)
  const nextStep = useStep((state) => state.nextStep)
  const prevStep = useStep((state) => state.prevStep)
  const selectedGameplay = useGameplay((state) => state.gameplayUrl)
  const selectedFont = useFont((state) => state.fontStyle)
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);

  useEffect(() => {
    const loadFFmpeg = async () => {
      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
      const ffmpeg = ffmpegRef.current;
  
      // Detaylı loglama ekleyelim
      ffmpeg.on("log", ({ message }) => {
        console.log("FFmpeg Log:", message);
        if (messageRef.current) {
          messageRef.current.innerHTML += message + "<br>";
        }
      });
  
      try {
        // FFmpeg'in yüklenip yüklenmediğini kontrol et
        if (ffmpeg.loaded) {
          console.log("FFmpeg zaten yüklü");
          setLoaded(true);
          return;
        }
  
        console.log("FFmpeg yükleniyor...");
        await ffmpeg.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
        });
        
        console.log("FFmpeg başarıyla yüklendi");
        setLoaded(true);
      } catch (error) {
        console.error("FFmpeg yükleme hatası - Detaylı hata:", error);
        alert("Video işleme modülü yüklenemedi. Lütfen sayfayı yenileyin.");
      }
    };
  
    loadFFmpeg();
  }, []);

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setUserVideo({ file, preview });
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

  const mergeVideos = async () => {
    
    if (!userVideo?.file || !selectedGameplay || !selectedFont) {
      alert("Lütfen tüm seçimleri tamamlayın");
      return;
    }
  
    setLoading(true);
    const ffmpeg = ffmpegRef.current;
  
    try {
      console.log("Video birleştirme başlıyor...");
      const gameplayFile = await getVideoFileFromPath(selectedGameplay);
  
      // Video sürelerini al
      const userDuration = await getVideoDuration(userVideo.file);
      const gameplayDuration = await getVideoDuration(gameplayFile);
      console.log("Video times took:", { userDuration, gameplayDuration });
  
      // Video dosyalarını buffer olarak oku
      const userBuffer = await readFileAsBuffer(userVideo.file);
      const gameplayBuffer = await readFileAsBuffer(gameplayFile);
      console.log("Videos buffers read");
  
      // Videoları FFmpeg'e yükle
      await ffmpeg.writeFile("user.mp4", new Uint8Array(userBuffer));
      await ffmpeg.writeFile("gameplay.mp4", new Uint8Array(gameplayBuffer));
      console.log("Videos uploaded to FFmpeg");
  
      // Önce videoları ölçeklendir
      await ffmpeg.exec([
        "-i", "user.mp4",
        "-i", "gameplay.mp4",
        "-filter_complex",
        "[0:v]crop=iw:ih/2:0:0,scale=1080:960[v0];[1:v]crop=iw:ih/2:0:0,scale=1080:960[v1];[v0][v1]vstack,scale=1080:1920",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-y",
        "output.mp4"
    ]);
      console.log("Videos merged");
  
      const data = await ffmpeg.readFile("output.mp4");
      console.log("Output video read");
      
      const videoBlob = new Blob([data], { type: "video/mp4" });
      setOutputVideo(URL.createObjectURL(videoBlob));
      console.log("Process done...");
  
    } catch (error) {
      console.error("Video merge error - ", error);
      alert("An error occured while processing the video...");
    } finally {
      nextStep();
      setLoading(false);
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

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-64" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {loading ? (<Loading text={"Processing the clip..."}/>) :
      (<div>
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
              <p className="text-zinc-600 text-xs">(It must be 9:16 format)</p>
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

{currentStep === 2 && (
        <ChooseGameplay />
      )}

      {currentStep === 3 && (
        <FontSelection />
      )}

      {currentStep === 4 && (
        <OutputVideo outputVideo={outputVideo} />
      )}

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
            className={`${currentStep !== 1 ? 'ml-auto w-32' : 'mx-auto w-48'} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Next
          </Button>
        ) : currentStep === STEPS.length - 1 ? (
          <Button
            onClick={mergeVideos}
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
              "Next"
            )}
          </Button>
        ) : null}
      </div>

      <p ref={messageRef} className="text-sm text-gray-600"></p>
    </div>)}
  </div>
);
}
