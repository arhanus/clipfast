import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Play } from "lucide-react"
import { Metadata } from 'next'
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Features from "@/components/Features"
export default function Home() {
  const features = [
    "Voiceover Stories",
    "Clips From Videos",
    "Split Screen Videos",
    "Auto Captions",
    "AI Images",
    "AI Voiceovers",
  ]

  return (
    <main className="flex flex-col items-center w-full 2xl:w-4/6 mx-auto">
      
      <div className="flex flex-col lg:flex-row items-center justify-between w-full gap-8 px-6 py-16 mt-24 overflow-hidden">
      <div className="fixed min-h-screen w-full overflow-hidden -z-10">
      <div
        className="fixed inset-0 -z-10 max-w-7xl mx-auto overflow-hidden"
        style={{
          backgroundImage: "radial-gradient(circle at center, hsl(var(--primary) / var(--dots-opacity)) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          mask: "radial-gradient(circle at center, black 0%, transparent 70%)",
          WebkitMask: "radial-gradient(circle at center, black 0%, transparent 70%)",
        }}
      />

      {/* Horizontal fade overlay */}
      <div
        className="fixed inset-0"
        style={{
          background:
            "linear-gradient(to right, transparent 0%, rgba(255,255,255,0) 20%, rgba(255,255,255,0) 80%, transparent 100%)",
        }}
      />

      {/* Vertical fade overlay */}
      <div
        className="fixed inset-0"
        style={{
          background: "linear-gradient(to bottom, rgba(255,255,255,0) 70%, var(--background) 100%)",
        }}
      />
    </div>
        <div className="flex flex-col items-center text-center w-full xl:w-1/2 mx-auto">
          <Features features={features} />
          <p className="text-muted-foreground text-lg mb-8 max-w-lg">
            Your all-in-one AI tool for creating faceless short-form content. Streamline your workflow and boost your
            creativity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" variant="outline" className="font-semibold" asChild>
              <Link href="/pricing">View pricing</Link>
            </Button>
            <Button size="lg" className="font-semibold group" asChild>
              <Link href="/dashboard">
                Get started <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            
          </div>
        </div>
      </div>

      

      <div className="w-full mt-36 ">
        {/* Marquee kısmı */}
        <h1 className="text-3xl sm:text-4xl font-bold text-center mb-8">Videos Generated With ClipFast.AI</h1>
        <div className="overflow-hidden mb-16">
          <div className="flex animate-scroll hover:pause-animation">
            {[...features, ...features].map((feature, index) => (
              <div 
                key={index} 
                className="flex-shrink-0 w-[200px] mx-3"
              >
                <div className="w-full aspect-[9/16] relative rounded-lg overflow-hidden">
                  <Image 
                    src={`/voiceover-story.png`} 
                    alt={feature} 
                    fill 
                    className="object-cover rounded-lg" 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

        <section className="w-10/12 mt-36" id="features">
        {/* Grid Cards kısmı */}
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8">Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mx-auto bg-background">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-secondary/30 border border-secondary p-6 rounded-lg w-full"
            >
              <h3 className="text-xl font-semibold mb-2 text-primary">{feature}</h3>
              <p className="text-sm">
                Create engaging content with our advanced AI-powered {feature.toLowerCase()} feature.
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="w-10/12 mt-36">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8">How to use?</h2>
        <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-lg bg-gradient-to-tr from-secondary to-primary">
          <Image 
            src="/dashboard.png" 
            alt="ClipFast.AI Dashboard" 
            fill 
            className="object-cover p-1 rounded-lg" 
          />
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
            <Button
              size="lg"
              variant="outline"
            >
              <Play className="mr-2 h-5 w-5" /> Watch Tutorial
            </Button>
          </div>
        </div>
      </section>

      <section className="w-10/12 mt-36 bg-background">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full mx-auto">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </main>
  )
}

const faqs = [
  {
    question: "What is ClipFast.AI?",
    answer:
      "ClipFast.AI is an all-in-one AI-powered platform for creating faceless short-form content. It offers features like voiceover stories, video clipping, auto captions, AI-generated images and voiceovers.",
  },
  {
    question: "Do I need any video editing experience?",
    answer:
      "No, ClipFast.AI is designed to be user-friendly and accessible to creators of all skill levels. Our AI-powered tools simplify the content creation process.",
  },
  {
    question: "Can I use ClipFast.AI for commercial purposes?",
    answer:
      "Yes, you can use content created with ClipFast.AI for commercial purposes. However, please check our pricing plans for specific usage terms and limitations.",
  },
  {
    question: "How does the AI voiceover feature work?",
    answer:
      "Our AI voiceover feature uses advanced text-to-speech technology to generate natural-sounding voiceovers. You can simply input your script, choose a voice, and the AI will create the voiceover for you.",
  },
  {
    question: "Is there a limit to how many videos I can create?",
    answer:
      "The number of videos you can create depends on your subscription plan. Check our pricing page for detailed information on limits for each plan.",
  },
  {
    question: "Can I cancel my subscription at any time?",
    answer:
      "Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.",
  },
]

export const metadata: Metadata = {
  title: "Create AI Videos and Content | ClipFast.AI",
  description: "Transform your content creation with AI-powered video generation, voiceovers, and automated editing tools.",
}

