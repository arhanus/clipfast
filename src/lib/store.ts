import { create } from 'zustand'

interface StepState {
  step: number
  nextStep: () => void
  prevStep: () => void
  reset: () => void
}

interface GameplayState {
  gameplayUrl: string;
  publicUrl: string;
  setGameplayUrl: (url: string) => void;
  setPublicUrl: (url: string) => void;
  reset: () => void
}

interface FontOption {
  value: string;
}

interface LoadingState {
  loading: boolean;
  setLoading: (value: boolean) => void;
  progress: number;
  setProgress: (value: number) => void;
  status: string;
  setStatus: (value: string) => void;
}

interface FontState {
  fontFamily: string;
  setFontFamily: (font: FontOption) => void;
  noCaptions: boolean;
  setNoCaptions: (value: boolean) => void;
  oneWord: boolean;
  setOneWord: (value: boolean) => void;
  isBold: boolean;
  setIsBold: (value: boolean) => void;
  textPlacement: string;
  setTextPlacement: (value: string) => void;
  textOutline: boolean;
  setTextOutline: (value: boolean) => void;
  highlights: boolean;
  setHighlights: (value: boolean) => void;
  textShadow: boolean;
  setTextShadow: (value: boolean) => void;
  textGlow: boolean;
  setTextGlow: (value:boolean) => void;
  isUppercase: boolean;
  setIsUppercase: (value: boolean) => void;
  isLowercase: boolean;
  setIsLowercase: (value: boolean) => void;
  dynamicHighlights: boolean;
  setDynamicHighlights: (value: boolean) => void;
  textScale: boolean;
  setTextScale: (value: boolean) => void;
  fontSize: number;
  setFontSize: (value: number) => void;
  textColor: string;
  setTextColor: (value: string) => void;
  highlightColor: string;
  setHighlightColor: (value: string) => void;
  shadowColor: string;
  setShadowColor: (value: string) => void;
  outlineColor: string;
  setOutlineColor: (value: string) => void;
  glowColor: string;
  setGlowColor: (value: string) => void;
}

interface VideoState {
  videoUrl: string | null;
  videoFile: File | null;
  setVideoUrl: (url: string | null) => void;
  setVideoFile: (file: File | null) => void;
  clearVideo: () => void;
  youtubeVideoUrl: string | null;
  setYoutubeVideoUrl: (url: string | null) => void;
  videoDuration: {startTime: number, endTime: number} | null;
  setVideoDuration: (startTime: number, endTime: number) => void;
}

interface VoiceState {
  voiceId: string | null;
  setVoiceId: (id: string) => void;
  reset: () => void;
  text: string;
  setText: (text: string) => void;

}

interface User {
  uid?: string; // User ID from backend
  id?: string; // Alternative user ID field
  email: string;
  name: string;
  credits: number;
  plan: string | {
    planType?: string;
  };
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

interface MusicState {
  musicFile: File | null;
  setMusicFile: (file: File | null) => void;
  musicUrl: string | null;
  setMusicUrl: (url: string | null) => void;
  startTime: number;
  setStartTime: (startTime: number) => void;
  endTime: number;
  setEndTime: (endTime: number) => void;
  volumeLevel: number;
  setVolumeLevel: (volumeLevel: number) => void;
  reset: () => void;
}

interface PricingDialogState {
  isOpen: boolean;
  openPricingDialog: () => void;
  closePricingDialog: () => void;
}

export const useStep = create<StepState>((set) => ({
  step: 1,
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: state.step - 1 })),
  reset: () => set({step: 1})
}))

export const useGameplay = create<GameplayState>((set) => ({
  gameplayUrl:'',
  publicUrl: '',
  setGameplayUrl: (url:string) => set(() => ({gameplayUrl: url})),
  setPublicUrl: (url:string) => set(() => ({publicUrl: url})),
  reset: () => set({gameplayUrl: '', publicUrl: ''})
}))

export const useFont = create<FontState>((set) => ({
  fontFamily: "LuckiestGuy",
  setFontFamily: (font: FontOption) => set(() => {
    if(font.value === "Anton" || font.value === "LuckiestGuy"){
      return { fontFamily: font.value, isBold: false }
    }
    return { fontFamily: font.value }
  }),
  
  noCaptions: false,
  setNoCaptions: (value: boolean) => set(() => ({ noCaptions: value })),
  oneWord: false,
  setOneWord: (value: boolean) => set(() => {
    if(value === true){
      return { 
        oneWord: value,
        dynamicHighlights: false,
      }
    }
    return { oneWord: value }
  }),
  isBold: false,
  setIsBold: (value: boolean) => set(() => ({isBold: value})),
  textPlacement: 'center',
  setTextPlacement: (value: string) => set(() => ({textPlacement: value})),
  textOutline: false,
  setTextOutline: (value: boolean) => set(() => { 
    if(value === true){
      return { 
        textOutline: value, 
        textShadow: false,
        textGlow: false 
      }
    }
    return { textOutline: value }
  }),
  textShadow: true,
  setTextShadow: (value: boolean) => set(() => { 
    if(value === true){
      return { 
        textShadow: value, 
        textOutline: false,
        textGlow: false 
      }
    }
    return { textShadow: value }
  }),
  textGlow: false,
  setTextGlow: (value: boolean) => set(() => {
    if(value === true){
      return { 
        textGlow: value,
        textOutline: false,
        textShadow: false 
      }
    }
    return { textGlow: value }
  }),
  highlights: true,
  setHighlights: (value: boolean) => set(() => {
    if(value === true){
      return { 
        highlights: value,
        dynamicHighlights: false,
      }
    }
    return { highlights: value }
  }),
  isUppercase: false,
  setIsUppercase: (value: boolean) => set((state) => {
    if (value && state.isLowercase) {
      return { isUppercase: value, isLowercase: false };
    }
    return { isUppercase: value };
  }),
  isLowercase: false,
  setIsLowercase: (value: boolean) => set((state) => {
    if (value && state.isUppercase) {
      return { isLowercase: value, isUppercase: false };
    }
    return { isLowercase: value };
  }),
  dynamicHighlights: false,
  setDynamicHighlights: (value: boolean) => set(() => {
    if(value === true){
      return { 
        dynamicHighlights: value,
        highlights: false,
        oneWord: false
      }
    }
    return { dynamicHighlights: value }
  }),
  textScale: false,
  setTextScale: (value) => set({ textScale: value }),
  fontSize: 15,
  setFontSize: (value: number) => set({ fontSize: value }),
  textColor: "#FFFFFF",
  setTextColor: (value: string) => set({ textColor: value }),
  highlightColor: "#FFCC00",
  setHighlightColor: (value: string) => set({ highlightColor: value }),
  shadowColor: "#000000",
  setShadowColor: (value: string) => set({ shadowColor: value }),
  outlineColor: "#000000",
  setOutlineColor: (value: string) => set({ outlineColor: value }),
  glowColor: "#FFFFFF",
  setGlowColor: (value: string) => set({ glowColor: value }),
}))

export const useLoading = create<LoadingState>((set) => ({
  loading: false, // Başlangıç değeri olarak null kullanıyoruz
  setLoading: (value: boolean) => set(() => ({loading: value})),
  progress: 0,
  setProgress: (value: number) => set(() => ({progress: value})),
  status: '',
  setStatus: (value: string) => set(() => ({status: value})),
}))

export const useVideo = create<VideoState>((set) => ({
  videoUrl: null, // UPLOAD INPUTU ILE YUKLENMIS VIDEO URL (ÖNİZLEME İÇİN)
  videoFile: null, // UPLOAD INPUTU ILE YUKLENMIS VIDEO FILE (GCS'YE YÜKLEMEK İÇİN)
  youtubeVideoUrl: null, // YOUTUBE URL (DİREKT BACKENDE GÖNDERİLEBİLİR)
  setYoutubeVideoUrl: (url: string | null) => set({ youtubeVideoUrl: url }),  
  setVideoUrl: (url) => set({ videoUrl: url }),
  setVideoFile: (file) => set({ videoFile: file }), 
  clearVideo: () => set({ videoUrl: null, videoFile: null, videoDuration: null }),
  videoDuration: null,
  setVideoDuration: (startTime: number, endTime: number) => set({ videoDuration: {startTime, endTime}}),
}));

export const useVoice = create<VoiceState>((set) => ({
  voiceId: '15CVCzDByBinCIoCblXo',
  setVoiceId: (id: string) => set({ voiceId: id }),
  text: '',
  setText: (text: string) => set({ text: text }),
  reset: () => set({ voiceId: '15CVCzDByBinCIoCblXo', text: '' })
}));

export const useAuth = create<AuthState>((set) => ({
  user: null,
  name: null,
  credits: 0,
  plan: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null })
}));

export const useMusic = create<MusicState>((set) => ({
  musicFile: null,
  musicUrl: null,
  startTime: 0,
  endTime: 0,
  volumeLevel: 0.05,
  setMusicFile: (file: File | null) => set({ musicFile: file }),
  setMusicUrl: (url: string | null) => set({ musicUrl: url }),
  setStartTime: (startTime: number) => set({ startTime }),
  setEndTime: (endTime: number) => set({ endTime }),
  setVolumeLevel: (volumeLevel: number) => set({ volumeLevel }),
  reset: () => set({ musicFile: null, musicUrl: null, startTime: 0, endTime: 0, volumeLevel: 0.05 })
}));

export const usePricingDialog = create<PricingDialogState>((set) => ({
  isOpen: false,
  openPricingDialog: () => set({ isOpen: true }),
  closePricingDialog: () => set({ isOpen: false }),
}));