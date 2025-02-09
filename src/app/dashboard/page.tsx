import Link from "next/link";

const features = [
  {
    title: "Voiceover Story",
    description: "Convert your text into dynamic video content with AI",
    url: "/dashboard/voiceover-story",
    icon: "📖"
  },
  {
    title: "Video to Clips",
    description: "Transform long videos into engaging short-form content automatically with AI",
    url: "/dashboard/video-to-clips",
    icon: "✂️"
  },
  {
    title: "Split Screen Video",
    description: "Create dual-view videos perfect for reaction content and gameplay",
    url: "/dashboard/split-screen",
    icon: "🎮"
  },
  {
    title: "AI Images",
    description: "Generate custom images and thumbnails with AI",
    url: "/dashboard/ai-images",
    icon: "🖼️"
  },
  {
    title: "AI Voiceover",
    description: "Add professional voiceovers to your videos using AI",
    url: "/dashboard/ai-voiceover",
    icon: "🗣️"
  },
  {
    title: "AI Auto Captions",
    description: "Add accurate captions to your videos automatically",
    url: "/dashboard/ai-auto-captions",
    icon: "💬"
  }
];

export default async function Dashboard() {
  return (
    <div className="p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-h-full gap-4 items-center justify-center">
        {features.map((feature) => (
          <Link
            key={feature.url}
            href={feature.url}
            prefetch={true}
            className="bg-sidebar min-h-96 hover:bg-sidebar/50 p-4 sm:p-6 rounded-xl flex flex-col items-center justify-center text-center group transition-all duration-300 hover:scale-[0.98] border"
          >
            <span className="text-3xl sm:text-4xl mb-2 sm:mb-4">{feature.icon}</span>
            <h2 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">{feature.title}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {feature.description}
            </p>
            <div className="mt-2 sm:mt-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Try Now →
            </div>
          </Link>
        ))}
        
        <Link
          href="/dashboard/settings"
          prefetch={true}
          className="border bg-sidebar hover:bg-sidebar/50 h-12 sm:h-16 rounded-xl px-4 sm:px-6 flex items-center justify-center text-center group transition-all duration-300 hover:scale-[0.98] col-span-full"
        >
          <span className="text-xl sm:text-2xl mr-2 sm:mr-4">⚙️</span>
          <h2 className="text-base sm:text-lg font-semibold">Settings</h2>
          <div className="ml-2 sm:ml-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Configure →
          </div>
        </Link>
      </div>
    </div>
  );
}
