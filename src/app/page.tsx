import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  
  return (
    <main className="flex flex-col items-center w-full">
      <div className="relative w-full lg:w-9/12 xl:w-7/12 aspect-[4/3]">
        <Image src="/homeVector.png" alt="" fill className="object-contain" />
      </div>
      <div className="flex flex-col justify-center items-center mt-4 mx-auto">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-wide text-center">
          Create Your Shorts, Reels or Tiktok Videos in{" "}
          <span className="text-primary">Minutes</span>
        </h1>
        <section className="text-zinc-500 text-sm sm:text-base px-12 text-center">
          Create your own story, prompts and images. And the good part is, AI
          will handle every step for you.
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
      <div className=" flex flex-col gap-6 w-full sm:w-9/12 ">
        <h1 className="text-center text-2xl sm:text-3xl font-bold">How to use ShortsFast.Ai</h1>
        <div className="bg-background p-6 border rounded-lg w-full text-foreground">
        Give a topic to our AI. It will create a story and give you the prompts for required images.
        If you like the results, it will automaticly start creating the images for you.
        </div>
        <div className="bg-background p-6 border rounded-lg w-full text-foreground">
        For every prompt, there will be 3 images created pick the one you like. 
        If you don&apos;t like any, you can re-generate the images. This process will be repeated for all of the prompts.
        </div>
      </div>
    </main>
  );
}
