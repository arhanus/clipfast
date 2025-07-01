import Link from "next/link";
import { ImageIcon, SplitSquareVertical, AudioLines, LetterText, BookOpen, Scissors } from "lucide-react";
import Projects from "@/components/Projects";
import WelcomeBack from "@/components/WelcomeBack";

const features = [
  {
    title: "Voiceover Story",
    description: "Convert your text into dynamic video content",
    url: "/dashboard/voiceover-story",
    icon: <BookOpen className="w-8 h-8" />
  },
  {
    title: "Clips from Video",
    description: "Transform long videos into short-form content",
    url: "/dashboard/clips-from-video",
    icon: <Scissors className="w-8 h-8" />
  },
  {
    title: "Split Screen",
    description: "Create dual-view videos for reactions",
    url: "/dashboard/split-screen",
    icon: <SplitSquareVertical className="w-8 h-8" />
  },
  {
    title: "Auto Captions",
    description: "Add accurate captions automatically",
    url: "/dashboard/ai-auto-captions",
    icon: <LetterText className="w-8 h-8" />
  },
  {
    title: "AI Voiceover",
    description: "Add professional voiceovers using AI",
    url: "/dashboard/ai-voiceover",
    icon: <AudioLines className="w-8 h-8" />
  },
  {
    title: "AI Images",
    description: "Generate custom images and thumbnails",
    url: "/dashboard/ai-images",
    icon: <ImageIcon className="w-8 h-8" />
  },
];

export default function Dashboard() {

  return (
    <div className="p-4 sm:px-10 sm:py-5 min-h-[calc(100vh-70px)] w-full 2xl:w-4/6 mx-auto flex flex-col">
      <WelcomeBack />
      {/* Features Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {features.map((feature) => (
          <Link
            key={feature.url}
            href={feature.url}
            className="flex flex-col gap-2 transition-colors group"
          >
            <div className="flex items-center justify-center bg-sidebar aspect-square border group-hover:bg-zinc-100 dark:group-hover:bg-sidebar/80 duration-150 p-6 rounded-xl w-full">
            <span className="text-primary">{feature.icon}</span>
            </div>
            <h3 className="mx-auto text-sm">{feature.title}</h3>
          </Link>
        ))}
      </div>

     <Projects/>
    </div>
  );
}
