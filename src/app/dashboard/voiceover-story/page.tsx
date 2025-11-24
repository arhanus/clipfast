"use client"
import { Button } from '@/components/ui/button'
import { Controller, useForm } from 'react-hook-form'
import api from '@/lib/axios'
import Loading from '@/components/Loading'
import { Step } from '@/lib/types'
import Stepper from '@/components/Stepper'
import ChooseVoice from '@/components/ChooseVoice'
import ChooseFont from '@/components/ChooseFont'
import { useStep, useLoading, useVoice, useFont, useVideo, useAuth, usePricingDialog } from '@/lib/store'
import Output from '@/components/Output'
import { useEffect, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { checkCreditsAndShowPricing } from '@/utils/pricingPopup'
import { toast } from 'sonner'
import { Lightbulb, CaseSensitive, Share, ChevronDown, Speech } from 'lucide-react'
import Coins from '@/components/Coins'
import { io } from 'socket.io-client'
import { useRouter } from 'next/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { PricingDialog } from '@/components/pricing/PricingDialog'

const STEPS: Step[] = [
  {
    number: 1,
    title: "Story Idea",
    icon: <Lightbulb size={20} />,
  },
  {
    number: 2,
    title: "Choose Voiceover",
    icon: <Speech size={20} />,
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

interface VideoType {
  name: string;
  type: string;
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
  const resetVoice = useVoice((state) => state.reset);
  const setProgress = useLoading((state) => state.setProgress);
  const setStatus = useLoading((state) => state.setStatus);
  const progress = useLoading((state) => state.progress);
  const status = useLoading((state) => state.status);
  const [videoType, setVideoType] = useState<VideoType | null>({name: "Auto Detect", type: "auto"});
  const { user } = useAuth(); // Kullanıcı bilgilerini al
  const isPricingDialogOpen = usePricingDialog((state) => state.isOpen);
  const closePricingDialog = usePricingDialog((state) => state.closePricingDialog);

  const router = useRouter();

  useEffect(() => {
    resetStep();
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
      // Credit kontrolü - Voiceover Story için 70 kredi gerekli
      if (!checkCreditsAndShowPricing(user?.credits, 70)) {
        return;
      }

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
        const socket = io(process.env.NEXT_PUBLIC_API_URL, {
          withCredentials: true,
          transports: ['websocket', 'polling']
        });
        
          const response = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/api/voiceover-story`, {
          storyIdea: storyInput,
          fontSettings: currentFontSettings,
          voiceId: voiceId,
          videoType: videoType?.type
        });
  
        const { processId } = response.data;
        
        if (!processId) {
          throw new Error("No process ID returned from API");
        }
                
        // İlerleme olayını dinle
        socket.on(`progress-${processId}`, (data) => {          
          if (typeof data.progress === 'number') {
            setProgress(data.progress);
          }
          
          if (data && data.status) {
            setStatus(data.status);
          }
          
          if (data.progress === 100 && data.videoUrl) {
            setVideoUrl(data.videoUrl);
            setLoading(false);
            nextStep();
            socket.disconnect();
          }
          
          if (data.error) {
            setLoading(false);
            toast(data.status || "An error occurred during processing");
            socket.disconnect();
          }
        });
        
        // API yanıtında videoUrl varsa (senkron işlem durumunda)
        if (response.data.videoUrl) {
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
        toast("An error occurred while processing your request.");
      }
      return; // Bu return'ü ekleyin, böylece aşağıdaki nextStep() çalışmaz
    }
    
    nextStep();
  };

  const handleBack = () => {
    if (currentStep === 1) {
      router.push('/dashboard');
    } else {
      prevStep();
    }
  };

  return (
    <div className='w-full px-4 min-h-[calc(100vh-70px)]'>
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading && <Loading progress={progress} status={status}/>}
      
      <div className="w-full max-w-7xl mx-auto">
        {currentStep === 1 && (
          <div className="mt-4 bg-sidebar border rounded-lg p-4">
            <div className='flex flex-col md:flex-row justify-between md:items-center'>
              <h2 className="text-2xl font-bold">Enter Your Story Idea</h2>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className='rounded-full text-xs text-muted-foreground'>
                    Video Type:
                    {videoType && <span className='text-xs text-primary'>{videoType.name}</span>}
                    <ChevronDown size={18} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-48'>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Auto Detect", type: "auto"})}>Auto-Detect</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Fun Fact", type: "funfact"})}>Fun Fact</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "History", type: "history"})}>History</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Science", type: "science"})}>Science</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Mystery", type: "mystery"})}>Mystery</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Lifestyle", type: "lifestyle"})}>Lifestyle</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Technology", type: "technology"})}>Technology</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Success Story", type: "success"})}>Success Story</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Brainrot", type: "brainrot"})}>Brainrot</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVideoType({name: "Custom Script", type: "custom"})}>Custom Script</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="relative">
              <Controller
                name="input"
                control={control}
                render={({ field }) => (
                  <Textarea 
                    placeholder='Topic of the story...' 
                    className='min-h-64 max-h-64 bg-white dark:bg-muted border dark:border-zinc-700 rounded-lg mt-2'
                    maxLength={1000}
                    {...field}
                    disabled={loading}
                  />
                )}
              />
              <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                {watch("input")?.length || 0}/1000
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
          <div className='mt-4'>
            <ChooseFont />
          </div>
        )}

        {currentStep === 4 && (
          <Output outputVideo={videoUrl}/>
        )}

        <form onSubmit={handleSubmit(handleNext)} className="my-4">
          <div className="flex justify-between border bg-sidebar p-4 rounded-lg">
            <Button type="button" onClick={handleBack} variant="outline" className="w-40 h-11">
              Back
            </Button>
            {currentStep < 4 && (
              <Button 
                type="submit" 
                className='ml-auto w-40 h-11' 
                disabled={
                  loading || 
                  (currentStep === 1 && !inputValue?.trim()) ||
                  (currentStep !== 1 && !storyInput) ||
                  (currentStep === 2 && !voiceId)
                }
              >
                {currentStep === 3 ? (
                  <span className="flex items-center gap-4">
                    Generate <span className='flex items-center gap-1'><Coins size={20} />70</span>
                  </span>
                ) : "Next"}
              </Button>
            )}
          </div>
        </form>
      </div>
      
      <PricingDialog 
        open={isPricingDialogOpen} 
        onOpenChange={closePricingDialog}
      />
    </div>
  );
};

export default VoiceoverStory;