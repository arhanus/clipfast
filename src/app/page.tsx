import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Scissors, Star, Quote, Speech, LetterText, SplitSquareVertical, ImageIcon, BookOpen } from "lucide-react"
import { Metadata } from 'next'
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { siteConfig } from "@/lib/metadata"

export default function Home() {
  return (
    <main className="flex flex-col items-center w-full">
      
      {/* 1. Hero Section */}
      <section className="relative w-full min-h-screen flex items-center justify-center px-6 py-16">
        {/* Background Pattern */}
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
          <div
            className="fixed inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(255,255,255,0) 70%, var(--background) 100%)",
            }}
          />
        </div>

        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center lg:justify-between gap-12">
          {/* Left Side - Content */}
          <div className="text-center lg:text-left lg:w-2/3">
            <Badge variant="secondary" className="mb-4">
              🚀 AI-Powered Content Creation
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6">
              Create Viral Short-Form 
              <span className="text-primary"> Videos in Minutes</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
              Transform your ideas into engaging TikTok, Instagram Reels, and YouTube Shorts with AI. 
              No editing skills required - just upload, customize, and share.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 justify-center lg:justify-start">
              <Button size="lg" className="font-semibold group" asChild>
                <Link href="/dashboard">
                  Start Creating<ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="font-semibold" asChild>
                <Link href="/pricing">
                  View Pricing
                </Link>
              </Button>
            </div>
          </div>
          
          {/* Right Side - Video Preview Mockup */}
          <div className="lg:w-1/3 justify-center lg:justify-end hidden lg:flex">
            <div className="relative">
              {/* Phone Mockup */}
              <div className="relative w-64 h-[480px] bg-[hsl(24,9.8%,10%)] border rounded-[2.5rem] p-3 shadow-2xl">
                
                {/* Volume Buttons - Left Side */}
                <div className="absolute left-[-8px] top-[120px] flex flex-col gap-2">
                  {/* Volume Up */}
                  <div className="w-[6px] h-[35px] bg-[hsl(24,9.8%,8%)] rounded-l-lg border-l border-zinc-700"></div>
                  {/* Volume Down */}
                  <div className="w-[6px] h-[35px] bg-[hsl(24,9.8%,8%)] rounded-l-lg border-l border-zinc-700"></div>
                </div>
                
                {/* Mute Switch - Left Side */}
                <div className="absolute left-[-6px] top-[80px]">
                  <div className="w-[4px] h-[20px] bg-[hsl(24,9.8%,8%)] rounded-l-md border-l border-zinc-700"></div>
                </div>
                
                {/* Power Button - Right Side */}
                <div className="absolute right-[-8px] top-[120px]">
                  <div className="w-[6px] h-[45px] bg-[hsl(24,9.8%,8%)] rounded-r-lg border-r border-zinc-700"></div>
                </div>
                
                {/* Screen */}
                <div className="w-full h-full bg-black rounded-[2rem] overflow-hidden relative">
                  {/* Video Content Area */}
                  <div className="absolute inset-0">
                    {/* Simulated Video Content */}
                    <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
                     <Image src="/homepage-gif-1.gif" alt="background-animation" fill className="object-cover" unoptimized />
                    </div>
                    
                    {/* Social Media UI Elements */}
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 space-y-6">
                      {/* Like Button */}
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm animate-bounce">
                        <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                      </div>
                      
                      {/* Comment Button */}
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      
                      {/* Share Button */}
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Bottom Caption Area */}
                    <div className="absolute bottom-6 left-4 right-16">
                      <div className="text-white text-sm font-semibold mb-1">@thiscanbeyou</div>
                      <div className="text-white/80 text-xs">Amazing AI-generated content! 🚀 #AI #Viral</div>
                    </div>
                  </div>
                </div>
                
                {/* Phone Details */}
                <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-20 h-4 bg-black rounded-full border border-zinc-800"></div>
                <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 w-32 h-[5px] bg-zinc-100 rounded-full"></div>
              </div>
              
              
              {/* Stats Badges */}
              <div className="absolute -left-8 top-20 bg-[hsl(24,9.8%,10%)] rounded-lg p-3 shadow-lg">
                <div className="text-xs text-muted-foreground">Views</div>
                <div className="font-bold text-lg text-white">2.4M</div>
              </div>
              
              <div className="absolute -right-8 bottom-32 bg-[hsl(24,9.8%,10%)] rounded-lg p-3 shadow-lg">
                <div className="text-xs text-muted-foreground">Likes</div>
                <div className="font-bold text-lg text-white">847K</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Social Proof */}
      <section className="w-full py-16 bg-muted/30">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-4">Trusted by 1,000+ Content Creators</h2>
            <div className="flex items-center justify-center gap-1 mb-8">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              ))}
              <span className="ml-2 text-muted-foreground">4.9/5 from 100+ reviews</span>
            </div>
          </div>

          {/* Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="relative">
                <CardContent className="pt-6">
                  <Quote className="h-8 w-8 text-primary/20 mb-4" />
                  <p className="text-sm mb-4">&quot;{testimonial.content}&quot;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="font-semibold">{testimonial.name[0]}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Videos Generated With ClipFast.AI */}
      <section className="w-full py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8">Videos Generated With ClipFast.AI</h2>
          <div className="overflow-hidden mb-16">
            <div className="flex animate-scroll hover:pause-animation">
              {[1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2].map((videoNum, index) => (
                <div 
                  key={index} 
                  className="flex-shrink-0 w-[200px] mx-3"
                >
                  <div className="w-full aspect-[9/16] relative rounded-lg overflow-hidden">
                    <video 
                      autoPlay 
                      loop 
                      muted 
                      playsInline
                      className="w-full h-full object-cover rounded-lg"
                    >
                      <source src={`/videos/preview-${videoNum}.mp4`} type="video/mp4" />
                      <Image 
                        src={`/voiceover-story.png`} 
                        alt={`Generated Video ${index + 1}`} 
                        fill 
                        className="object-cover rounded-lg" 
                      />
                    </video>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Features */}
      <section className="w-full py-16" id="features">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need to Go Viral</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powerful AI tools designed to help you create engaging content that captures attention and drives engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreFeatures.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="w-full py-16 bg-muted/30">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">Create professional videos in just 3 simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <div key={index} className="text-center relative">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                  {index + 1}
                </div>
                <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
                {index < howItWorks.length - 1 && (
                  <ArrowRight className="hidden md:block absolute top-8 -right-4 h-6 w-6 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Use Cases */}
      <section className="w-full py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Perfect For Every Creator</h2>
            <p className="text-xl text-muted-foreground">No matter your niche, ClipFast.AI helps you create better content</p>
          </div>

          <div className="flex justify-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
              {useCases.map((useCase, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="text-4xl mb-4">{useCase.emoji}</div>
                    <CardTitle className="text-lg">{useCase.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{useCase.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Pricing Section */}
      <section className="w-full py-16" id="pricing">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-muted-foreground">Choose the plan that fits your content creation needs</p>
          </div>

          <div className="text-center mb-8">
            <Button variant="outline" asChild>
              <Link href="/pricing">View All Plans & Features</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 8. FAQ Section */}
      <section className="w-full py-16 bg-muted/30">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-muted-foreground">Everything you need to know about ClipFast.AI</p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="w-full py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Create Viral Content?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of creators who are already using ClipFast.AI to grow their audience
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="font-semibold group" asChild>
              <Link href="/dashboard">
                Start Creating Now <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="font-semibold" asChild>
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

// Data for the components
const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Content Creator",
    content: "ClipFast.AI helped me grow my YouTube channel from 1K to 100K subscribers in just 3 months. The AI voiceovers are incredible!"
  },
  {
    name: "Mike Chen",
    role: "Digital Marketer",
    content: "This tool saves me 10+ hours per week. I can create a hours worth of content with just one click."
  },
  {
    name: "Emma Rodriguez",
    role: "Teacher",
    content: "The quality is amazing and my students love the videos. It's like having a full video production team."
  }
]

const coreFeatures = [
  {
    icon: BookOpen,
    title: "Voiceover Story",
    description: "Transform text into engaging videos with AI-generated visuals, transitions, and effects automatically."
  },
  {
    icon: Scissors,
    title: "Smart Video Clipping",
    description: "Extract the best moments from long videos and turn them into viral short-form content instantly."
  },
  {
    icon: LetterText,
    title: "Auto Captions",
    description: "Add accurate, styled captions automatically. Increase engagement and accessibility with zero effort."
  },
  {
    icon: Speech,
    title: "AI Voiceovers",
    description: "Generate natural-sounding voiceovers in multiple languages and voices. Perfect for storytelling and narration."
  },
  {
    icon: SplitSquareVertical,
    title: "Split Screen Videos",
    description: "Create engaging split-screen content perfect for reactions, comparisons, and storytelling formats."
  },
  {
    icon: ImageIcon,
    title: "AI Images",
    description: "Generate stunning visuals and backgrounds that perfectly match your content theme and style."
  },
]

const howItWorks = [
  {
    title: "Upload or Create",
    description: "Upload your video, paste a URL or type your video idea."
  },
  {
    title: "Customize with AI",
    description: "Choose your style, voice, and format. Our AI handles the heavy lifting while you maintain creative control."
  },
  {
    title: "Export & Share",
    description: "Download your video or share directly to TikTok, Instagram, YouTube, and other platforms."
  }
]

const useCases = [
  {
    emoji: "🎬",
    title: "Content Creators",
    description: "Create consistent, engaging content for your social media channels and grow your following."
  },
  {
    emoji: "🎓",
    title: "Educators",
    description: "Transform lessons into engaging video content that students actually want to watch."
  },
  {
    emoji: "📱",
    title: "Influencers",
    description: "Scale your content production and maintain consistent posting across all platforms."
  }
]

const faqs = [
  {
    question: "What is ClipFast.AI?",
    answer: "ClipFast.AI is an AI-powered platform that helps you create viral short-form videos for TikTok, Instagram Reels, YouTube Shorts, and other social media platforms. No editing experience required."
  },
  {
    question: "Do I need video editing experience?",
    answer: "Not at all! ClipFast.AI is designed for creators of all skill levels. Our AI handles the technical aspects while you focus on your creative vision."
  },
  {
    question: "What types of videos can I create?",
    answer: "You can create storytelling videos, extract engaging clips from long videos, add auto captions, generate AI voiceovers, create split-screen content to keep your audience engaged, and produce AI-generated images for your videos."
  },
  {
    question: "How does the AI voiceover feature work?",
    answer: "Simply input your script, choose from our library of natural-sounding voices, and our AI will generate professional-quality voiceovers in seconds. We support multiple languages and voice styles."
  },
  {
    question: "Can I use the content commercially?",
    answer: "Yes! All content created with ClipFast.AI can be used for commercial purposes if you have the rights to the content."
  },
  {
    question: "How long does it take to create a video?",
    answer: "Most videos are generated in under 2 minutes. Voiceover Story and Clips From Video features may take up to 5 minutes depending on length and complexity."
  },
  {
    question: "Can I cancel my subscription anytime?",
    answer: "Absolutely! You can cancel your subscription at any time. Your access will continue until the end of your current billing period with no additional charges."
  }
]

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} - AI Video Creation Platform for Content Creators`,
  },
  description: "Create viral short-form videos with AI. Generate voiceovers, auto captions, split-screen videos, and AI images. Perfect for TikTok, Instagram Reels, and YouTube Shorts.",
  keywords: [
    ...siteConfig.keywords,
    "viral video creator",
    "short form content",
    "tiktok video maker",
    "instagram reels creator",
    "youtube shorts generator",
    "social media content",
    "content automation",
    "video marketing tools"
  ],
  openGraph: {
    ...siteConfig,
    title: `${siteConfig.name} - Create Viral Videos with AI`,
    description: "Transform your content ideas into viral videos in minutes. AI-powered tools for voiceovers, captions, and video editing.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} - Create Viral Videos with AI`,
    description: "Transform your content ideas into viral videos in minutes. AI-powered tools for voiceovers, captions, and video editing.",
    images: [siteConfig.ogImage],
    creator: "@clipfastai",
  },
  alternates: {
    canonical: siteConfig.url,
  },
  other: {
    "google-site-verification": process.env.GOOGLE_SITE_VERIFICATION || "",
  },
}

