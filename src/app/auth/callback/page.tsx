'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/lib/store'

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const { setUser } = useAuth()

  useEffect(() => {
    const isNewUser = searchParams?.get('isNewUser') === 'true'

    // API'den kullanıcı bilgilerini al
    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/me`, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        'Referrer-Policy': 'origin'
      }
    })
      .then(response => {
        setUser(response.data.user)
        
        if (isNewUser) {
          toast({
            title: "Hoş geldiniz!",
            description: "Hesabınız başarıyla oluşturuldu.",
            className: "bg-green-500 text-zinc-800 border-green-600"
          })
        }
        
        router.push('/dashboard')
      })
      .catch(error => {
        console.error('Auth callback error:', error)
        toast({
          title: "Hata",
          description: "Oturum bilgileri alınamadı. Lütfen tekrar giriş yapın.",
          variant: "destructive"
        })
        router.push('/login')
      })
  }, [router, searchParams, setUser, toast])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-pulse text-lg">Yönlendiriliyor...</div>
    </div>
  )
} 