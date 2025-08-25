"use client"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import api from "@/lib/axios"

export default function VerifyEmail() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState("loading")
  const [message, setMessage] = useState("")

  const code = searchParams.get("code")
  const email = searchParams.get("email")

  useEffect(() => {
    if (!code || !email) {
      setStatus("error")
      setMessage("Invalid verification link")
      return
    }

    verifyEmail()
  }, [code, email])

  const verifyEmail = async () => {
    try {
      const response = await api.post("/api/verify-email", {
        code,
        email,
      })

      const data = response.data

      if (data.success) {
        setStatus("success")
        setMessage("Email verified successfully!")

        if (data.token) {
          localStorage.setItem("token", data.token)
        }

        setTimeout(() => {
          window.location.href = "/dashboard"
        }, 2000)
      } else {
        setStatus("error")
        setMessage(data.message || "Verification failed")
      }
    } catch (error) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Network error occurred")
      console.error(error)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-semibold">Email Verification</CardTitle>
          <CardDescription>
            {status === "loading" && "We're verifying your email address"}
            {status === "success" && "Your email has been successfully verified"}
            {status === "error" && "There was a problem verifying your email"}
          </CardDescription>
        </CardHeader>

        <CardContent className="text-center space-y-6">
          {status === "loading" && (
            <div className="space-y-4">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground">Verifying your email address...</p>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-4">
              <CheckCircle className="w-12 h-12 mx-auto text-green-600" />
              <div className="space-y-2">
                <p className="text-green-600 font-medium">{message}</p>
                <p className="text-sm text-muted-foreground">Redirecting you to the dashboard in a moment...</p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              <XCircle className="w-12 h-12 mx-auto text-destructive" />
              <div className="space-y-4">
                <p className="text-destructive font-medium">{message}</p>
                <Button asChild className="w-full">
                  <a href="/login">Try Again</a>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
