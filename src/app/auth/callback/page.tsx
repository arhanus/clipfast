'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = searchParams.get('token')
    if (token) {
      // Token'ı sakla
      localStorage.setItem('token', token)
      // Ana sayfaya yönlendir
      router.push('/')
    }
  }, [router, searchParams])

  return <div>Logging you in...</div>
}