"use client"

import { useEffect } from 'react'
import { usePostHog } from 'posthog-js/react'
import { useAuth } from '@/lib/store'

export function PostHogIdentifier() {
  const posthog = usePostHog()
  const { user } = useAuth()

  useEffect(() => {
    // Kullanıcı varsa ve henüz identify edilmemişse
    if (user && posthog) {
      // Plan değerini güvenli bir şekilde çıkar
      const planValue = typeof user.plan === 'string' 
        ? user.plan 
        : user.plan?.planType || 'unknown';
      
      posthog.identify(user.id || user.uid, {
        email: user.email,
        name: user.name,
        plan: planValue,
        credits: user.credits || 0,
      })
    }
  }, [user, posthog])

  return null
}

