"use client";

import { Button } from "@/components/ui/button"
import { Download, ChevronDown, Loader2 } from "lucide-react"
import { useState, useEffect } from 'react'
import { useLoading, useVoice, useAuth } from '@/lib/store'
import { useForm } from "react-hook-form"
import Loading from '@/components/Loading';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ChooseVoice from "@/components/ChooseVoice";
import { toast } from 'sonner'
import api from "@/lib/axios";
import Coins from "@/components/Coins";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";


interface FormValues {
  text: string;
  voiceId: string;
}

const downloadAudio = async (url: string) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
      withCredentials: true,
    });
    const blob = await response.data;
    
    // Dosya adını URL'den çıkar veya varsayılan ad kullan
    const fileName = 'voiceover.mp3';
    
    // Tarayıcıda indirme dialogu başlat
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    // URL'i temizle
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('Download error:', error);
    toast.error("Failed to download the audio file.");
  }
};

const Page = () => {
  const { register, handleSubmit, setValue, watch } = useForm<FormValues>()
  const loading = useLoading((state) => state.loading)
  const setLoading = useLoading((state) => state.setLoading)
  const [audioOutput, setAudioOutput] = useState<string | null>(null)
  const [voiceDialogOpen, setVoiceDialogOpen] = useState(false);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("Aria");
  const progress = useLoading((state) => state.progress)
  const status = useLoading((state) => state.status)
  const setProgress = useLoading((state) => state.setProgress)
  const setStatus = useLoading((state) => state.setStatus)
  const voiceId = useVoice((state) => state.voiceId)
  const setVoiceId = useVoice((state) => state.setVoiceId)
  const user = useAuth((state) => state.user)
  const setUser = useAuth((state) => state.setUser)

  const updateUserCredits = async (creditsUsed: number) => {
    if (!user || !auth.currentUser) {
      throw new Error('User not authenticated');
    }

    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    const currentCredits = userData.credits || 0;
    const newCredits = currentCredits - creditsUsed;

    if (newCredits < 0) {
      throw new Error('Insufficient credits');
    }

    await updateDoc(userRef, {
      credits: newCredits,
      updatedAt: serverTimestamp()
    });

    // Update local user state
    setUser({ ...user, credits: newCredits });
    
    return newCredits;
  };

  useEffect(() => {
    if (voiceId) {
      setValue("voiceId", voiceId);
    }
  }, [voiceId, setValue]);

  const onSubmit = async (data: FormValues) => {
    if (!voiceId || !data.text.trim()) return;
    
    const requiredCredits = Math.ceil(data.text.length * 0.005);
    
    // Check credits before starting
    if (!user || user.credits < requiredCredits) {
      toast.error("Insufficient credits! You can upgrade your plan from the pricing page.");
      return;
    }

    setAudioOutput(null);
    setLoading(true);
    setProgress(0);
    setStatus("Starting process...");

    try {
      // Deduct credits first
      await updateUserCredits(requiredCredits);

      // Get user token
      const userToken = await auth.currentUser?.getIdToken();
      if (!userToken) {
        throw new Error('Unable to get authentication token');
      }

      // Simulate progress updates
      let currentProgress = 0;
      const progressInterval = setInterval(() => {
        currentProgress += 10;
        if (currentProgress >= 90) {
          clearInterval(progressInterval);
          setProgress(90);
        } else {
          setProgress(currentProgress);
        }
      }, 500);

      setStatus("Generating voiceover...");

      const response = await fetch('/api/generate-voiceover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: data.text,
          voiceId: voiceId,
          userToken: userToken
        }),
      });

      clearInterval(progressInterval);
      setProgress(100);
      setStatus("Voiceover generated successfully!");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate voiceover');
      }

      const result = await response.json();

      if (result.success && result.audioUrl) {
        setAudioOutput(result.audioUrl);
        setLoading(false);
        toast("Your voiceover has been generated successfully.");
      } else {
        throw new Error('No audio URL received');
      }
    } catch (error: Error | unknown) {
      console.error('Error generating voiceover:', error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while generating the voiceover.";
      toast.error(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col gap-4 mx-auto min-h-[calc(100vh-70px)]'>
      {loading && <Loading progress={progress} status={status}/>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-7xl mx-auto px-4">
        <div className='space-y-2 bg-sidebar border rounded-lg p-4'>
          <h2 className='text-lg font-semibold'>Choose Voice</h2>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between bg-white dark:bg-muted border dark:border-zinc-700"
            onClick={() => setVoiceDialogOpen(true)}
          >
            {selectedVoiceName || "Select a voice"}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>

          <Dialog open={voiceDialogOpen} onOpenChange={setVoiceDialogOpen}>
            <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto bg-sidebar border rounded-lg p-4">
              <DialogHeader>
                <DialogTitle>Choose Voice</DialogTitle>
              </DialogHeader>
              <ChooseVoice 
                onVoiceSelect={(id, name) => {
                  setVoiceId(id);
                  setSelectedVoiceName(name);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>

        <div className='space-y-2 bg-sidebar border rounded-lg p-4'>
          <h2 className='text-lg font-semibold'>Enter Text</h2>
          <div className="relative">
            <textarea
              placeholder="Enter text for voiceover..."
              maxLength={10000}
              className="w-full min-h-[300px] resize-none bg-white dark:bg-muted shadow-sm dark:border-zinc-700 py-2 px-3 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...register("text", { required: true , maxLength: {
                value: 2000,
                message: "Text cannot exceed 2000 characters"
              }})}
            />
            <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
              {watch("text")?.length || 0}/2000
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
            <span className="flex items-center gap-4">
              Generate Voiceover <span className='flex items-center gap-1'><Coins size={20} />{Math.ceil(watch("text")?.length * 0.036) || 0}</span>
            </span>
          )}
        </Button>
      </form>

      {audioOutput && (
        <div className="fixed bottom-0 space-y-4 w-screen bg-sidebar border-t">
          <div className="flex items-center justify-center w-2/3 max-w-7xl mx-auto p-4">
            <audio 
              controls 
              className="w-full h-10 border rounded-full [&::-webkit-media-controls-enclosure]:bg-background [&::-webkit-media-controls-panel]:bg-background [&::-webkit-media-controls-current-time-display]:hidden [&::-webkit-media-controls-time-remaining-display]:hidden [&::-webkit-media-controls-timeline]:mx-2 [&::-webkit-media-controls-volume-slider]:hidden [&::-webkit-media-controls-mute-button]:hidden [&::-webkit-media-controls-toggle-closed-captions-button]:hidden [&::-webkit-media-controls-fullscreen-button]:hidden" 
              controlsList="noplaybackrate nodownload"
              key={audioOutput}
              src={audioOutput}
            >
              Your browser does not support the audio element.
            </audio>
            <div>
              <Button 
                onClick={() => downloadAudio(audioOutput)}
                className='relative right-10 rounded-l-none rounded-r-full h-10 border-none'
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Download Audio</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Page