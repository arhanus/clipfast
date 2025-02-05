import { create } from 'zustand'

interface StepState {
  step: number
  nextStep: () => void
  prevStep: () => void
  reset: () => void
}

interface GameplayState {
  gameplayUrl: string;
  setGameplayUrl: (url: string) => void;
  reset: () => void
}

interface FontOption {
  value: string;
}

interface LoadingState {
  loading: boolean;
  setLoading: (value: boolean) => void;
  
}

interface FontState {
  fontFamily: string;
  setFontFamily: (font: FontOption) => void;
  reset: () => void;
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
  fontSettings: {
    fontFamily: string;
    noCaptions: boolean;
    oneWord: boolean;
    isBold: boolean;
    textPlacement: string;
    textOutline: boolean;
    highlights: boolean;
    isUppercase: boolean;
    isLowercase: boolean;
    textShadow: boolean;
  };
  setFontSettings: () => void;
  dynamicHighlights: boolean;
  setDynamicHighlights: (value: boolean) => void;
  textScale: boolean;
  setTextScale: (value: boolean) => void;
}

interface VideoState {
  videoUrl: string | null;
  videoFile: File | null;
  setVideoUrl: (url: string | null) => void;
  setVideoFile: (file: File | null) => void;
  clearVideo: () => void;
}

interface VoiceState {
  voiceId: string | null;
  setVoiceId: (id: string) => void;
  reset: () => void;
  text: string;
  setText: (text: string) => void;

}

interface User {
  uid: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useStep = create<StepState>((set) => ({
  step: 1,
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: state.step - 1 })),
  reset: () => set({step: 1})
}))

export const useGameplay = create<GameplayState>((set) => ({
  gameplayUrl:'',
  setGameplayUrl: (url:string) => set(() => ({gameplayUrl: url})),
  reset: () => set({gameplayUrl: ''})
}))

export const useFont = create<FontState>((set) => ({
  fontFamily: "Montserrat",
  setFontFamily: (font: FontOption) => set(() => ({fontFamily: font.value})),
  reset: () => set({fontFamily: "Montserrat"}),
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
  isBold: true,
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
  fontSettings: {
    fontFamily: "Montserrat",
    noCaptions: false,
    oneWord: false,
    isBold: true,
    textPlacement: 'center',
    textOutline: false,
    textShadow: true,
    highlights: true,
    isUppercase: false,
    isLowercase: false
  },
  setFontSettings: () => set(() => ({
    fontSettings: {
      fontFamily: useFont.getState().fontFamily,
      noCaptions: useFont.getState().noCaptions,
      oneWord: useFont.getState().oneWord,
      isBold: useFont.getState().isBold,
      textPlacement: useFont.getState().textPlacement,
      textOutline: useFont.getState().textOutline,
      textShadow: useFont.getState().textShadow,
      highlights: useFont.getState().highlights,
      isUppercase: useFont.getState().isUppercase,
      isLowercase: useFont.getState().isLowercase
    }
  })),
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
}))

export const useLoading = create<LoadingState>((set) => ({
  loading: false, // Başlangıç değeri olarak null kullanıyoruz
  setLoading: (value: boolean) => set(() => ({loading: value})),
}))

export const useVideo = create<VideoState>((set) => ({
  videoUrl: null,
  videoFile: null,
  setVideoUrl: (url) => set({ videoUrl: url }),
  setVideoFile: (file) => set({ videoFile: file }),
  clearVideo: () => set({ videoUrl: null, videoFile: null }),
}));

export const useVoice = create<VoiceState>((set) => ({
  voiceId: '9BWtsMINqrJLrRacOk9x',
  setVoiceId: (id: string) => set({ voiceId: id }),
  text: '',
  setText: (text: string) => set({ text: text }),
  reset: () => set({ voiceId: '9BWtsMINqrJLrRacOk9x', text: '' })
}));

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  logout: () => set({ user: null, token: null })
}));