"use client"

import { PricingContent } from "@/components/pricing/PricingContent"
import { useEffect } from "react"
import { usePostHog } from "posthog-js/react"

const PricingPage = () => {
  const posthog = usePostHog()

  useEffect(() => {
    // Pricing sayfası görüntülendiğinde event gönder
    if (posthog) {
      posthog.capture('pricing_page_viewed', {
        source: 'pricing_page',
        timestamp: new Date().toISOString(),
      })
    }
  }, [posthog])

  return (
    <div className="min-h-screen">
      <div className="pt-24 pb-16 px-4">
        <PricingContent />
      </div>
    </div>
  )
}

export default PricingPage