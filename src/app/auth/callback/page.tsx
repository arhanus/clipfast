'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import api from '@/lib/axios'

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const isNewUser = searchParams?.get('isNewUser') === 'true'

    // API'den kullanıcı bilgilerini al
    api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/me`, {
     withCredentials: true
    })
      .then(response => {
        if (!response.data.success) {
          throw new Error('Authentication failed')
        }
        return response.data
      })
      .then(data => {
        if (data.success) {
          // Kullanıcı tipine göre yönlendir
          if (isNewUser) {
            router.push('/onboarding')
          } else {
            router.push('/dashboard')
          }
        } else {
          throw new Error(data.error || 'Authentication failed')
        }
      })
      .catch(err => {
        console.error('Auth error:', err)
        setError('Authentication failed. Please try again.')
        setTimeout(() => router.push('/login'), 2000)
      })
  }, [router, searchParams])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error}
            <div className="mt-2 text-sm text-muted-foreground">
              Redirecting to login...
            </div>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md bg-sidebar">
        <CardContent className="flex flex-col items-center justify-center space-y-4 pt-6">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-lg font-medium">Completing your login...</p>
        </CardContent>
      </Card>
    </div>
  )
} 