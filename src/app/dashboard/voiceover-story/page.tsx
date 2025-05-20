"use client"
import { Button } from '@/components/ui/button'
import { Controller, useForm } from 'react-hook-form'
import api from '@/lib/axios'
import Loading from '@/components/Loading'
import { Step } from '@/lib/types'
import Stepper from '@/components/Stepper'
import ChooseVoice from '@/components/ChooseVoice'
import ChooseFont from '@/components/ChooseFont'
import { useStep, useLoading, useVoice, useFont, useVideo } from '@/lib/store'
import Output from '@/components/Output'
import { useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { Lightbulb, CaseSensitive, Share, AudioLines } from 'lucide-react'
import Coins from '@/components/Coins'
import { io } from 'socket.io-client'


const STEPS: Step[] = [
  {
    number: 1,
    title: "Story Idea",
    icon: <Lightbulb size={20} />,
  },
  {
    number: 2,
    title: "Choose Voice",
    icon: <AudioLines size={20} />,
  },
  {
    number: 3,
    title: "Choose Font",
    icon: <CaseSensitive size={20} />,
  },
  {
    number: 4,
    title: "Share & Download",
    icon: <Share size={18} />,
  },
];

interface IFormInput {
  input: string;
}

const VoiceoverStory = () => {
  const currentStep = useStep((state) => state.step);
  const nextStep = useStep((state) => state.nextStep);
  const prevStep = useStep((state) => state.prevStep);
  const loading = useLoading((state) => state.loading);
  const setLoading = useLoading((state) => state.setLoading);
  const storyInput = useVoice((state) => state.text);
  const voiceId = useVoice((state) => state.voiceId);
  const setStoryInput = useVoice((state) => state.setText);
  const setVoiceId = useVoice((state) => state.setVoiceId);
  const setVideoUrl = useVideo((state) => state.setVideoUrl);
  const videoUrl = useVideo((state) => state.videoUrl);
  const resetStep = useStep((state) => state.reset);
  const resetFont = useFont((state) => state.reset);
  const resetVoice = useVoice((state) => state.reset);
  const setProgress = useLoading((state) => state.setProgress);
  const setStatus = useLoading((state) => state.setStatus);
  const progress = useLoading((state) => state.progress);
  const status = useLoading((state) => state.status);


  useEffect(() => {
    resetStep();
    resetFont();
    resetVoice();
  }, [])

  const { handleSubmit, control, watch } = useForm<IFormInput>({
    defaultValues: {
      input: ""
    }
  });

  const inputValue = watch("input");

  const handleNext = async (data: IFormInput) => {
    if (currentStep === 1) {
      setStoryInput(data.input);
      nextStep();
      return;
    }
    
    if (currentStep === 3) {
      try {
        // Loading state'i başlat
        setLoading(true);
        setProgress(0);
        setStatus('Preparing...');
        
        const currentFontSettings = {
          fontFamily: useFont.getState().fontFamily,
          isBold: useFont.getState().isBold,
          textPlacement: useFont.getState().textPlacement,
          textOutline: useFont.getState().textOutline,
          textShadow: useFont.getState().textShadow,
          textGlow: useFont.getState().textGlow,
          highlights: useFont.getState().highlights,
          isUppercase: useFont.getState().isUppercase,
          isLowercase: useFont.getState().isLowercase,
          dynamicHighlights: useFont.getState().dynamicHighlights,
          textScale: useFont.getState().textScale,
          oneWord: useFont.getState().oneWord,
          noCaptions: useFont.getState().noCaptions,
          fontSize: useFont.getState().fontSize,
          textColor: useFont.getState().textColor,
          outlineColor: useFont.getState().outlineColor,
          shadowColor: useFont.getState().shadowColor,
          glowColor: useFont.getState().glowColor,
          highlightColor: useFont.getState().highlightColor, 
        };
  
        // Socket.IO bağlantısını API isteğinden ÖNCE kur
        console.log("Connecting to Socket.IO server...");
        const socket = io(process.env.NEXT_PUBLIC_API_URL, {
          withCredentials: true,
          transports: ['websocket', 'polling']
        });
        
        socket.on('connect', () => {
          console.log('Socket connected:', socket.id);
        });
        
        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
        });
        
        // API isteği
        console.log("Sending API request...");
        const response = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/voiceover-story`, {
          storyIdea: storyInput,
          fontSettings: currentFontSettings,
          voiceId: voiceId
        }, {
          withCredentials: true
        });
  
        console.log("API response:", response.data);
        const { processId } = response.data;
        
        if (!processId) {
          throw new Error("No process ID returned from API");
        }
        
        console.log("Listening for progress events on:", `progress-${processId}`);
        
        // İlerleme olayını dinle
        socket.on(`progress-${processId}`, (data) => {
          console.log(`Received progress for ${processId}:`, data);
          
          if (typeof data.progress === 'number') {
            setProgress(data.progress);
          }
          
          if (data && data.status) {
            setStatus(data.status);
          }
          
          if (data.progress === 100 && data.videoUrl) {
            console.log("Process completed, video URL:", data.videoUrl);
            setVideoUrl(data.videoUrl);
            setLoading(false);
            nextStep();
            socket.disconnect();
          }
          
          if (data.status === 'Error') {
            console.error("Process error:", data.error);
            setLoading(false);
            toast({
              title: "Error",
              description: data.error || "An error occurred during processing",
              variant: "destructive"
            });
            socket.disconnect();
          }
        });
        
        // API yanıtında videoUrl varsa (senkron işlem durumunda)
        if (response.data.videoUrl) {
          console.log("Video URL from API response:", response.data.videoUrl);
          setVideoUrl(response.data.videoUrl);
          setLoading(false);
          nextStep();
          socket.disconnect();
        }
        
        // Asenkron işlem durumunda, burada loading'i kapatma ve nextStep() çağırma
        // İşlem Socket.IO üzerinden takip edilecek
        
      } catch (error) {
        console.error('Error:', error);
        setLoading(false);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "An error occurred while processing your request.",
          variant: "destructive"
        });
      }
      return; // Bu return'ü ekleyin, böylece aşağıdaki nextStep() çalışmaz
    }
    
    nextStep();
  };

  return (
    <div className='w-full px-4 min-h-[calc(100vh-70px)]'>
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading && <Loading progress={progress} status={status}/>}
      
      <div className="w-full max-w-7xl mx-auto">
        {currentStep === 1 && (
          <div className="mt-4 bg-sidebar border rounded-lg p-4">
            <h2 className="text-2xl font-bold">Enter Your Story Idea</h2>
            <div className="relative">
              <Controller
                name="input"
                control={control}
                render={({ field }) => (
                  <Textarea 
                    placeholder='Topic of the story...' 
                    className='min-h-64 max-h-64 bg-white dark:bg-muted border dark:border-zinc-700 rounded-lg mt-2'
                    maxLength={500}
                    {...field}
                    disabled={loading}
                  />
                )}
              />
              <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                {watch("input")?.length || 0}/500
              </span>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <ChooseVoice 
            onVoiceSelect={(id) => {
              setVoiceId(id);
            }}
          />
        )}

        {currentStep === 3 && (
          <ChooseFont />
        )}

        {currentStep === 4 && (
          <Output outputVideo={videoUrl}/>
        )}

        <form onSubmit={handleSubmit(handleNext)} className="mt-4">
          <div className="flex justify-between">
            {currentStep > 1 && (
              <Button type="button" onClick={prevStep} variant="outline" className="w-40">
                Back
              </Button>
            )}
            {currentStep < 4 && (
              <Button 
                type="submit" 
                className='ml-auto w-40' 
                disabled={
                  loading || 
                  (currentStep === 1 && !inputValue?.trim()) ||
                  (currentStep !== 1 && !storyInput) ||
                  (currentStep === 2 && !voiceId)
                }
              >
                {currentStep === 3 ? (
                  <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />15</span>
                  </span>
                ) : "Next"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default VoiceoverStory;