"use client"
import { Button } from '@/components/ui/button'
import { Controller, useForm } from 'react-hook-form'
import axios from 'axios'
import { generateVoiceover } from '@/lib/client-functions'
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
import { Gem } from 'lucide-react'


const STEPS: Step[] = [
  {
    number: 1,
    title: "Story Idea",
    icon: "📝",
  },
  {
    number: 2,
    title: "Choose Voice",
    icon: "🎙️",
  },
  {
    number: 3,
    title: "Choose Font",
    icon: "💬",
  },
  {
    number: 4,
    title: "Output",
    icon: "✨",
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
  const setVideoUrl = useVideo((state) => state.setVideoUrl);
  const videoUrl = useVideo((state) => state.videoUrl);
  const resetStep = useStep((state) => state.reset);
  const resetFont = useFont((state) => state.reset);
  const resetVoice = useVoice((state) => state.reset);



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
        setLoading(true);
        // Kredi kontrolü
        const creditCheck = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/update-credits`, {
          amount: 15
        }, {
          withCredentials: true
        });

        if (!creditCheck.data.success) {
          toast({
            title: "Error",
            description: "Insufficient credits. Please upgrade your plan.",
            variant: "destructive"
          });
          return;
        }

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
        };
        
        const scriptAndImage = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generate-script`, {
          input: storyInput
        });
        /* const voiceover = await generateVoiceover(scriptAndImage.data.script, voiceId!);
        
        const base64Audio = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result as string;
            resolve(base64.split(',')[1]);
          };
          reader.readAsDataURL(voiceover);
        }); */

        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/create-video`, {
          script: scriptAndImage.data.script,
          imagePrompts: scriptAndImage.data.imagePrompts,
          /* audioBase64: base64Audio, */
          fontSettings: currentFontSettings
        });
        console.log("RESPONSE:",response)
        console.log("RESPONSE DATA:",response.data)
        console.log("RESPONSE DATA VIDEO URL:",response.data.videoUrl)
        setVideoUrl(response.data.videoUrl);
      } catch (error) {
        console.error('Error:', error);
        toast({
          title: "Error",
          description: "An error occurred while processing your request.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
        nextStep();
        return;
      }
    }
    nextStep();
  };

  return (
    <div className='w-full p-4'>
      <Stepper currentStep={currentStep} STEPS={STEPS} />
      
      {loading && <Loading text="Please wait..." />}
      
      <div className="w-full max-w-7xl mx-auto p-4">
        {currentStep === 1 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold">Enter Your Story Idea</h2>
            <div className="relative">
              <Controller
                name="input"
                control={control}
                render={({ field }) => (
                  <Textarea 
                    placeholder='Topic of the story...' 
                    className='min-h-64 max-h-64'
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
          <ChooseVoice />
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
              <Button type="button" onClick={prevStep} variant="outline" className="w-32">
                Back
              </Button>
            )}
            {currentStep < 4 && (
              <Button 
                type="submit" 
                className='ml-auto w-32' 
                disabled={
                  loading || 
                  (currentStep === 1 && !inputValue?.trim()) ||
                  (currentStep !== 1 && !storyInput)
                }
              >
                {currentStep === 3 ? (
                  <span className="flex items-center">
                    Generate <Gem className="ml-2" /> 15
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