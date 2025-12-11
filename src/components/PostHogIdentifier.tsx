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
      posthog.identify(user.id || user.uid, {
        email: user.email,
        name: user.name,
        plan: user.plan?.planType || user.plan,
        credits: user.credits || 0,
      })
    }
  }, [user, posthog])

  return null
}

