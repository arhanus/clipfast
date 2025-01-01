"use client";

import NoSSRWrapper from "@/components/NoSSRWrapper";
import Stepper from "@/components/Stepper";
import UploadClip from "@/components/SplitScreen";
import { useStep } from "@/lib/store";
import { FileVideo, Gamepad2, CaseSensitive, Download } from "lucide-react";

const STEPS = [
  { icon: <FileVideo size={20} />, title: "Upload Clip", number: 1 },
  { icon: <Gamepad2 size={20} />, title: "Choose Gameplay", number: 2 },
  { icon: <CaseSensitive size={20} />, title: "Choose Font", number: 3 },
  { icon: <Download size={18} />, title: "Preview & Download", number: 4 },
];

export default function Page() {
  const currentStep = useStep((state) => state.step);

  return (
    <div>
      <Stepper currentStep={currentStep} STEPS={STEPS}></Stepper>
      <NoSSRWrapper>
        <UploadClip STEPS={STEPS} />
      </NoSSRWrapper>
    </div>
  );
}
