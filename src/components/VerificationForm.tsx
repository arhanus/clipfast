"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Mail, ExternalLink, CheckCircle } from "lucide-react";
import { loginUser } from "@/lib/auth-functions";
import { useAuth } from "@/lib/store";

interface VerificationFormProps {
  email: string;
  password?: string; // Şifreyi de prop olarak al
  onResend: () => Promise<void>;
  error?: string;
  isLoading?: boolean;
}

export function VerificationForm({
  email,
  password,
  onResend,
  error,
  isLoading,
}: VerificationFormProps) {
  const [isResending, setIsResending] = useState(false);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [autoCheckInterval, setAutoCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const { setUser } = useAuth();

  // 5 saniyede bir email doğrulaması kontrol et
  useEffect(() => {
    if (password) {
      const interval = setInterval(async () => {
        await checkEmailVerification();
      }, 5000);
      
      setAutoCheckInterval(interval);
      
      return () => {
        if (interval) clearInterval(interval);
      };
    }
  }, [email, password]);

  const checkEmailVerification = async () => {
    if (!password || isCheckingVerification) return;
    
    try {
      setIsCheckingVerification(true);
      const response = await loginUser(email, password);
      
      // Eğer doğrulama gerektirmiyorsa, başarılı giriş yapılmış demektir
      if (!response.requiresVerification && response.user) {
        console.log("Email verified! Auto-login successful");
        setUser(response.user);
        
        // Interval'i temizle
        if (autoCheckInterval) {
          clearInterval(autoCheckInterval);
        }
        
        // Dashboard'a yönlendir
        window.location.href = "/dashboard";
      }
    } catch (error) {
      // Sessizce devam et, kullanıcıyı rahatsız etme
      console.log("Auto-verification check failed:", error);
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    await onResend(); // onResend fonksiyonunu çağır
    setIsResending(false);
  };

  return (
    <Card className="w-full max-w-md bg-background border-none">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
         
            <Mail className="w-8 h-8 text-primary" />
          
        </div>
        <CardTitle>Check Your Email</CardTitle>
        <CardDescription>
          We&apos;ve sent a verification link to {email}. Please check your inbox and click the link to verify your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {password && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <h4 className="font-semibold text-green-800 dark:text-green-400">Auto-Login Enabled</h4>
            </div>
            <p className="text-sm text-green-700 dark:text-green-300">
              We&apos;re automatically checking for email verification. Once verified, you&apos;ll be logged in automatically.
            </p>
          </div>
        )}
        
        <div className="bg-muted p-4 rounded-lg">
          <h4 className="font-semibold mb-2 flex items-center">
            <ExternalLink className="w-4 h-4 mr-2" />
            Instructions:
          </h4>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal ml-4">
            <li>Check your email inbox</li>
            <li>Look for an email from ClipFast.AI</li>
            <li>Click the verification link</li>
            <li>{password ? "You'll be automatically logged in" : "Return here and try logging in again"}</li>
          </ol>
        </div>
        
        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        
        <div>
          
          
          <Button
            type="button"
            variant="outline"
            onClick={handleResend}
            disabled={isLoading || isResending}
            className="w-full"
          >
            {isResending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Resend Verification Email"
            )}
          </Button>
          
          {!password && (
            <Button
              type="button"
              variant="link"
              onClick={() => window.location.reload()}
              className="w-full text-sm text-muted-foreground hover:text-primary"
            >
              I&apos;ve verified my email, refresh page
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
