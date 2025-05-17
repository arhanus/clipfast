"use client";

import NoSSRWrapper from "@/components/NoSSRWrapper";
import Stepper from "@/components/Stepper";
import { useStep } from "@/lib/store";
import { FileVideo, Gamepad2, CaseSensitive, Share } from "lucide-react";
import SplitScreen from "@/components/SplitScreen";

const STEPS = [
  { icon: <FileVideo size={20} />, title: "Upload Clip", number: 1 },
  { icon: <Gamepad2 size={20} />, title: "Choose Gameplay", number: 2 },
  { icon: <CaseSensitive size={20} />, title: "Choose Font", number: 3 },
  { icon: <Share size={18} />, title: "Share & Download", number: 4 },
];

export default function Page() {
  const currentStep = useStep((state) => state.step);

  return (
    <div className="w-full px-4 min-h-[calc(100vh-70px)] pb-4">
      <Stepper currentStep={currentStep} STEPS={STEPS}></Stepper>
      <NoSSRWrapper>
        <SplitScreen STEPS={STEPS} />
      </NoSSRWrapper>
    </div>
  );
}
