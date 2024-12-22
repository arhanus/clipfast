'use client'

import NoSSRWrapper from "@/components/NoSSRWrapper";
import Stepper from "@/components/Stepper";
import UploadClip from "@/components/UploadClip";
import { useGameplay, useStep } from "@/lib/store";
import { useEffect } from "react";

const STEPS = [
  { number: 1, title: "Upload Clip" },
  { number: 2, title: "Choose Gameplay" },
  { number: 3, title: "Choose Font" },
  { number: 4, title: "Preview & Download" },
];

export default function Page() {
  const currentStep = useStep((state) => state.step)
  const resetStep = useStep((state) => state.reset);
  const resetGameplay = useGameplay((state) => state.reset);

  useEffect(()=>{
  resetStep();
  resetGameplay();
  }, [])
  return (
  <>
  <Stepper currentStep={currentStep} STEPS={STEPS}></Stepper>
  <NoSSRWrapper>
    <UploadClip STEPS={STEPS}/>
  </NoSSRWrapper>
  </>)
}