"use client";

import { generateVoiceover } from '@/lib/client-functions'
import { Button } from "@/components/ui/button"
import { Download, ChevronDown, Loader2, Gem } from "lucide-react"
import { useState } from 'react'
import { useLoading } from '@/lib/store'
import { useForm } from "react-hook-form"
import Loading from '@/components/Loading';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ChooseVoice from "@/components/ChooseVoice";
import { toast } from "@/hooks/use-toast"
import axios from "axios"


interface FormValues {
  text: string;
  voiceId: string;
}

const handleGenerate = async (voiceId: string, text: string) => {
  const voiceover = await generateVoiceover(text, voiceId)
  return voiceover
}

const Page = () => {
  const { register, handleSubmit, setValue, watch } = useForm<FormValues>()
  const loading = useLoading((state) => state.loading)
  const setLoading = useLoading((state) => state.setLoading)
  const [audioOutput, setAudioOutput] = useState<string | null>(null)
  const [voiceDialogOpen, setVoiceDialogOpen] = useState(false);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");

  const onSubmit = async (data: FormValues) => {
    if (!data.voiceId || !data.text.trim()) return;
    setAudioOutput(null);
    setLoading(true);
    
    try {
      // Kredi kontrolü
      const creditCheck = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/update-credits`, {
        amount: 5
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

      const voiceover = await handleGenerate(data.voiceId, data.text);
      setAudioOutput(URL.createObjectURL(voiceover));
    } catch (error) {
      console.error('Error generating voiceover:', error);
      toast({
        title: "Error",
        description: "An error occurred while generating the voiceover.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col gap-4 mx-auto'>
      {loading && <Loading text="please wait"/>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-7xl mx-auto p-4">
        <div className='space-y-2'>
          <h2 className='text-lg font-semibold'>Choose Voice</h2>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between"
            onClick={() => setVoiceDialogOpen(true)}
          >
            {selectedVoiceName || "Select a voice"}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>

          <Dialog open={voiceDialogOpen} onOpenChange={setVoiceDialogOpen}>
            <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Choose Voice</DialogTitle>
              </DialogHeader>
              <ChooseVoice onVoiceSelect={(id, name) => {
                setValue("voiceId", id);
                setSelectedVoiceName(name);
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className='space-y-2'>
          <h2 className='text-lg font-semibold'>Enter Text</h2>
          <div className="relative">
            <textarea
              placeholder="Enter text for voiceover..."
              maxLength={10000}
              className="w-full min-h-[300px] resize-none py-2 px-3 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...register("text", { required: true })}
            />
            <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
              {watch("text")?.length || 0}/10000
            </span>
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={loading || !watch("voiceId") || !watch("text")}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <span className="flex items-center">
              Generate Voiceover <Gem className="ml-2" /> 5
            </span>
          )}
        </Button>
      </form>

      {audioOutput && (
        <div className="fixed bottom-0 space-y-4 w-screen bg-sidebar border-t">
          <div className="flex items-center justify-center w-full max-w-7xl mx-auto p-4">
            <audio 
              controls 
              className="w-full h-10 [&::-webkit-media-controls-enclosure]:bg-background [&::-webkit-media-controls-panel]:bg-background [&::-webkit-media-controls-current-time-display]:hidden [&::-webkit-media-controls-time-remaining-display]:hidden [&::-webkit-media-controls-timeline]:mx-2 [&::-webkit-media-controls-volume-slider]:hidden [&::-webkit-media-controls-mute-button]:hidden [&::-webkit-media-controls-toggle-closed-captions-button]:hidden [&::-webkit-media-controls-fullscreen-button]:hidden" 
              controlsList="noplaybackrate nodownload"
            >
              <source src={audioOutput} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
            <div>
              <Button asChild className='relative right-10 rounded-l-none rounded-r-full h-10 border-none'>
                <a 
                  href={audioOutput} 
                  download="voiceover.mp3"
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Download Audio</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Page