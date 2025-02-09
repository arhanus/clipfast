"use client"
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

const features = [
  "Voiceover Stories",
  "Clips From Videos",
  "Split Screen Videos",
  "Auto Captions",
  "AI Images",
  "AI Voiceovers"
];

export default function Home() {
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentFeature((prev) => (prev + 1) % features.length);
        setIsFlipping(false);
      }, 200); // Yazı aşağı kaydıktan sonra yeni yazıyı göster
    }, 2500);

    return () => clearInterval(interval);
  }, []);
  
  return (
    <main className="flex flex-col items-center w-full max-w-7xl mx-auto px-4">
      <div className="relative w-full lg:w-9/12 xl:w-7/12 aspect-[4/3]">
        <Image src="/homeVector.png" alt="" fill className="object-contain" />
      </div>
      <div className="flex flex-col justify-center items-center mt-4 mx-auto">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-wide text-center flex items-center gap-4">
          Create{" "}
          <span className="inline-block overflow-hidden h-[1.2em]">
            <span 
              className={`inline-block text-primary min-w-[280px] ${
                isFlipping 
                  ? "animate-slide-out" 
                  : "animate-slide-in"
              }`}
              style={{ 
                willChange: 'transform',
                display: 'block'
              }}
            >
              {features[currentFeature]}
            </span>
          </span>
        </h1>
        <section className="text-zinc-500 text-sm sm:text-base px-12 text-center">
          Your all in one AI tool for creating faceless short form content.
        </section>
      </div>
      <div className="mt-8 space-x-4">
        <Link href={"/dashboard"}>
        <Button size={"lg"} className="font-semibold">
          Get started
        </Button>
        </Link>
        <Link href={"/pricing"}>
        <Button size={"lg"} className="font-semibold" variant={"outline"}>
          Pricing
        </Button>
        </Link>
      </div>
      <hr className="w-full m-12" />
      <div className="flex flex-col gap-6 w-full">
        <h1 className="text-center text-2xl sm:text-3xl font-bold">How to use ClipFast.AI</h1>
        <div className="relative w-full overflow-hidden">
          <Image 
            src={"/dashboard.png"} 
            alt="dashboard" 
            width={1152}
            height={648}
            className="object-contain rounded-lg"
            quality={100}
          />
        </div>
      </div>
    </main>
  );
}
