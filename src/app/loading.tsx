import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <>
      <div className="fixed inset-0 backdrop-blur-sm bg-black/30" />
      <div className="fixed inset-0 w-full h-screen flex flex-col items-center justify-center gap-4 z-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    </>
  );
}