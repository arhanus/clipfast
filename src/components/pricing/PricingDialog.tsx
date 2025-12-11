"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { PricingContent } from "./PricingContent"
import { useEffect } from "react"
import { usePostHog } from "posthog-js/react"

interface PricingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PricingDialog({ open, onOpenChange }: PricingDialogProps) {
  const posthog = usePostHog()

  useEffect(() => {
    // Dialog açıldığında event gönder
    if (open && posthog) {
      posthog.capture('pricing_dialog_opened', {
        source: 'insufficient_credits',
        timestamp: new Date().toISOString(),
      })
    }
  }, [open, posthog])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center">
          
          <DialogTitle className="text-2xl md:text-4xl font-bold mx-auto">
            <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            Simple, transparent pricing
            </span>
          </DialogTitle>
          
          <DialogDescription className="text-base text-gray-600 max-w-2xl mx-auto">
            You need more credits to continue. Choose a plan that fits your content creation needs.
          </DialogDescription>
        </DialogHeader>

        <PricingContent 
          compact={true}
          showHeader={false}
        />
      </DialogContent>
    </Dialog>
  )
}