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
  name: string;
  value: string;
  preview: string;
}

interface LoadingState {
  loading: boolean;
  setLoading: (value: boolean) => void;
  
}


interface FontState {
  fontStyle: FontOption | null; // object yerine FontOption tipini kullanıyoruz
  setFontStyle: (font: FontOption) => void;
  reset: () => void;
  noCaptions: boolean;
  setNoCaptions: (value: boolean) => void;
  wordByWord: boolean;
  setWordByWord: (value: boolean) => void;
  isBold: boolean;
  setIsBold: (value: boolean) => void;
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
  fontStyle: { name: "Basic", value: "Arial", preview: "ABC abc 123" },
  setFontStyle: (font: FontOption) => set(() => ({fontStyle: font})),
  reset: () => set({fontStyle: null}),
  noCaptions: false,
  setNoCaptions: (value: boolean) => set(() => ({noCaptions: value})),
  wordByWord: false,
  setWordByWord: (value: boolean) => set(() => ({wordByWord: value})),
  isBold: false,
  setIsBold: (value: boolean) => set(() => ({isBold: value}))
}))

export const useLoading = create<LoadingState>((set) => ({
  loading: false, // Başlangıç değeri olarak null kullanıyoruz
  setLoading: (value: boolean) => set(() => ({loading: value})),
}))