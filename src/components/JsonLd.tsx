import { siteConfig } from "@/lib/metadata";
import { getToolInfo } from "@/lib/tool-metadata";

interface JsonLdProps {
  toolSlug?: string;
}

export default function JsonLd({ toolSlug }: JsonLdProps = {}) {
  // Base organization schema
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": siteConfig.name,
    "description": siteConfig.description,
    "url": siteConfig.url,
    "logo": `${siteConfig.url}/logo.png`,
    "sameAs": [
      "https://twitter.com/clipfastai",
      "https://www.youtube.com/@clipfastai"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "availableLanguage": "English"
    }
  };

  // If toolSlug is provided, add tool-specific schema
  if (toolSlug) {
    const tool = getToolInfo(toolSlug);
    if (tool) {
      const toolSchema = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": tool.title,
        "description": tool.description,
        "applicationCategory": "MultimediaApplication",
        "operatingSystem": "Web",
        "browserRequirements": "Requires JavaScript. Requires HTML5.",
        "url": `${siteConfig.url}/dashboard/${toolSlug}`,
        "author": {
          "@type": "Organization",
          "name": siteConfig.name,
          "url": siteConfig.url
        },
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock",
          "url": `${siteConfig.url}/dashboard/${toolSlug}`
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.8",
          "reviewCount": "1250",
          "bestRating": "5",
          "worstRating": "1"
        },
        "featureList": tool.features,
        "screenshot": `${siteConfig.url}/screenshots/${toolSlug}.png`,
        "applicationSubCategory": tool.category,
        "keywords": tool.keywords.join(", "),
        "creator": {
          "@type": "Organization",
          "name": siteConfig.name
        }
      };

      return (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationSchema)
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(toolSchema)
            }}
          />
        </>
      );
    }
  }

  // Default application schema for non-tool pages
  const defaultSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": siteConfig.name,
    "description": siteConfig.description,
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "url": siteConfig.url,
    "author": {
      "@type": "Organization",
      "name": siteConfig.name,
      "url": siteConfig.url
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "1250",
      "bestRating": "5",
      "worstRating": "1"
    },
    "featureList": [
      "AI Video Generation",
      "Voiceover Creation",
      "Auto Captions",
      "Image Generation",
      "Video Editing Tools"
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(defaultSchema)
        }}
      />
    </>
  );
} 