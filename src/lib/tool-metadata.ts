import { Metadata } from 'next'
import { siteConfig } from './metadata'

export interface ToolInfo {
  title: string
  description: string
  keywords: string[]
  category: string
  icon: string
  features: string[]
  useCases: string[]
  duration: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
}

export const toolsConfig: Record<string, ToolInfo> = {
  'ai-voiceover': {
    title: 'AI Voiceover Generator',
    description: 'Transform your text into professional-quality voiceovers using advanced AI voice synthesis technology.',
    keywords: [
      'ai voiceover',
      'text to speech',
      'voice generator',
      'ai voice',
      'voiceover maker',
      'speech synthesis',
      'audio generation',
      'voice cloning'
    ],
    category: 'Audio Generation',
    icon: '🎤',
    features: [
      'Multiple voice options',
      'Natural-sounding speech',
      'Adjustable speed and tone',
      'High-quality audio output',
      'Multiple languages'
    ],
    useCases: [
      'Video narration',
      'Podcast creation',
      'Educational content',
      'Marketing videos',
      'Audiobook production'
    ],
    duration: '2-5 minutes',
    difficulty: 'Beginner'
  },
  'ai-auto-captions': {
    title: 'AI Auto Captions Generator',
    description: 'Automatically generate accurate captions and subtitles for your videos using advanced speech recognition AI.',
    keywords: [
      'auto captions',
      'subtitle generator',
      'video captions',
      'speech to text',
      'subtitle maker',
      'closed captions',
      'video accessibility',
      'automatic transcription'
    ],
    category: 'Video Editing',
    icon: '📝',
    features: [
      'Automatic speech recognition',
      'Multiple languages',
      'Customizable styling',
      'High accuracy',
      'Fast processing'
    ],
    useCases: [
      'Social media videos',
      'Educational content',
      'Marketing videos',
      'Accessibility compliance',
      'International content'
    ],
    duration: '3-7 minutes',
    difficulty: 'Beginner'
  },
  'ai-images': {
    title: 'AI Image Generator',
    description: 'Create stunning AI-generated images and thumbnails for your content with advanced artificial intelligence image generation.',
    keywords: [
      'ai image generator',
      'ai art',
      'image creation',
      'thumbnail maker',
      'ai graphics',
      'digital art generator',
      'custom images',
      'ai artwork'
    ],
    category: 'Image Generation',
    icon: '🎨',
    features: [
      'High-quality image generation',
      'Multiple art styles',
      'Custom prompts',
      'Fast generation',
      'Various resolutions'
    ],
    useCases: [
      'Video thumbnails',
      'Social media posts',
      'Blog illustrations',
      'Marketing materials',
      'Creative projects'
    ],
    duration: '1-3 minutes',
    difficulty: 'Beginner'
  },
  'split-screen': {
    title: 'Split Screen Video Creator',
    description: 'Create engaging split-screen videos combining your content with gameplay footage. Perfect for reaction videos and storytelling.',
    keywords: [
      'split screen video',
      'reaction video maker',
      'gameplay overlay',
      'dual video',
      'video combiner',
      'picture in picture',
      'multi-view video'
    ],
    category: 'Video Editing',
    icon: '📱',
    features: [
      'Gameplay video library',
      'Custom positioning',
      'Multiple layouts',
      'Font customization',
      'Seamless integration'
    ],
    useCases: [
      'Reaction videos',
      'Gaming content',
      'Storytelling videos',
      'Educational content',
      'Entertainment videos'
    ],
    duration: '5-10 minutes',
    difficulty: 'Intermediate'
  },
  'smart-video-clipping': {
    title: 'AI Video Clipper',
    description: 'Automatically extract the best moments from long videos and create engaging short clips for social media.',
    keywords: [
      'video clipper',
      'short clips',
      'video highlights',
      'content extraction',
      'social media clips',
      'video editing',
      'clip generator',
      'video moments'
    ],
    category: 'Video Editing',
    icon: '✂️',
    features: [
      'AI-powered clip detection',
      'Multiple clip formats',
      'Smart highlight extraction',
      'Automatic editing',
      'Social media optimization'
    ],
    useCases: [
      'Social media content',
      'Video highlights',
      'Content repurposing',
      'Marketing clips',
      'Educational snippets'
    ],
    duration: '5-15 minutes',
    difficulty: 'Intermediate'
  },
  'voiceover-story': {
    title: 'AI Voiceover Story Creator',
    description: 'Create engaging story videos with AI-generated voiceovers, perfect for social media and content creation.',
    keywords: [
      'story creator',
      'voiceover story',
      'ai story',
      'video story',
      'content creation',
      'social media content',
      'storytelling video',
      'narrative video'
    ],
    category: 'Content Creation',
    icon: '📖',
    features: [
      'AI voiceover generation',
      'Story templates',
      'Visual storytelling',
      'Multiple voice options',
      'Custom backgrounds'
    ],
    useCases: [
      'Social media stories',
      'Educational content',
      'Brand storytelling',
      'Personal narratives',
      'Marketing content'
    ],
    duration: '5-10 minutes',
    difficulty: 'Intermediate'
  },
  'background-music': {
    title: 'Background Music Adder',
    description: 'Add professional background music to your videos with precise timing control and seamless audio mixing.',
    keywords: [
      'background music',
      'video music',
      'audio mixing',
      'music overlay',
      'video soundtrack',
      'audio enhancement',
      'music synchronization',
      'video audio editing'
    ],
    category: 'Audio Editing',
    icon: '🎵',
    features: [
      'Music file upload',
      'Precise timing control',
      'Audio waveform visualization',
      'Volume adjustment',
      'Seamless audio mixing'
    ],
    useCases: [
      'Social media videos',
      'Marketing content',
      'Educational videos',
      'Personal projects',
      'Professional presentations'
    ],
    duration: '3-7 minutes',
    difficulty: 'Beginner'
  }
}

export function getToolInfo(toolSlug: string): ToolInfo | null {
  return toolsConfig[toolSlug] || null
}

export function generateToolMetadata(toolSlug: string): Metadata {
  const tool = getToolInfo(toolSlug)
  
  if (!tool) {
    return {
      title: 'Tool Not Found',
      description: 'The requested tool could not be found.'
    }
  }

  const toolTitle = `${tool.title} - AI Video Creation Tool`
  const toolDescription = `${tool.description} Create professional content in minutes with ClipFast.AI.`

  return {
    title: toolTitle,
    description: toolDescription,
    keywords: [...siteConfig.keywords, ...tool.keywords],
    openGraph: {
      title: toolTitle,
      description: toolDescription,
      url: `${siteConfig.url}/dashboard/${toolSlug}`,
      images: [
        {
          url: `${siteConfig.url}/og-${toolSlug}.png`,
          width: 1200,
          height: 630,
          alt: tool.title,
        },
      ],
      type: 'website',
      siteName: siteConfig.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: toolTitle,
      description: toolDescription,
      images: [`${siteConfig.url}/og-${toolSlug}.png`],
      creator: '@clipfastai',
    },
    alternates: {
      canonical: `${siteConfig.url}/dashboard/${toolSlug}`,
    },
    other: {
      'article:section': tool.category,
      'article:tag': tool.keywords.join(', '),
    },
  }
} 