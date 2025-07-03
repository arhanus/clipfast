import { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/metadata'
import { toolsConfig } from '@/lib/tool-metadata'

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();
  
  // Static pages
  const staticPages = [
    {
      url: siteConfig.url,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    {
      url: `${siteConfig.url}/dashboard`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/pricing`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8, 
    },
  ];

  // Dynamic tool pages
  const toolPages = Object.keys(toolsConfig).map(toolSlug => ({
    url: `${siteConfig.url}/dashboard/${toolSlug}`,
    lastModified: currentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [
    ...staticPages,
    ...toolPages,
  ];
} 