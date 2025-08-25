"use client";

import { useState } from "react";
import Script from "next/script";
import { LoginForm } from "@/components/login-form";
import { loginUser, registerUser, resendVerificationCode } from "@/lib/auth-functions";
import { useAuth } from "@/lib/store";
import { VerificationForm } from "@/components/VerificationForm";

interface AuthError {
  message: string;
}

const getReadableErrorMessage = (error: AuthError) => {
  return error.message || 'An error occurred. Please try again';
};

// reCAPTCHA için global type tanımları
declare global {
  interface Window {
    grecaptcha: {
      enterprise: {
        ready: (callback: () => void) => void;
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
      };
    };
  }
}

export default function Login() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState(""); // Şifreyi sakla
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);
  const { setUser } = useAuth();

  const RECAPTCHA_SITE_KEY = "6LciKbErAAAAABnGdSjDZbkI-CA0UOQtrsipELp1";

  // reCAPTCHA token alma fonksiyonu
  const getRecaptchaToken = async (action: string): Promise<string | null> => {
    if (!recaptchaLoaded || !window.grecaptcha) {
      console.warn('reCAPTCHA not loaded yet');
      return null;
    }

    try {
      return await new Promise((resolve) => {
        window.grecaptcha.enterprise.ready(async () => {
          try {
            const token = await window.grecaptcha.enterprise.execute(RECAPTCHA_SITE_KEY, { action });
            resolve(token);
          } catch (error) {
            console.error('reCAPTCHA execution failed:', error);
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.error('reCAPTCHA token generation failed:', error);
      return null;
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      // reCAPTCHA token al (optional, fallback if not loaded)
      const recaptchaToken = await getRecaptchaToken('LOGIN');
      
      // reCAPTCHA yüklenmemişse warning ver ama devam et
      if (!recaptchaToken && recaptchaLoaded) {
        setError("Security verification failed. Please try again.");
        return;
      }

      const response = await loginUser(email, password, recaptchaToken || undefined);
      console.log("login response", response);
      
      // Verification kontrolü - email doğrulanmamışsa verification form göster
      if (response.requiresVerification || 
          (response.user && !response.user.isVerified) ||
          (response.user && response.user.emailVerified === false)) {
        setPendingEmail(email);
        setPendingPassword(password);
        setError("");
        setShowVerification(true);
        return;
      }
      
      setUser(response.user);
      window.location.href = "/dashboard";
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      
      // reCAPTCHA token al (optional, fallback if not loaded)
      const recaptchaToken = await getRecaptchaToken('REGISTER');
      
      // reCAPTCHA yüklenmemişse warning ver ama devam et
      if (!recaptchaToken && recaptchaLoaded) {
        setError("Security verification failed. Please try again.");
        return;
      }

      const response = await registerUser(email, password, name, recaptchaToken || undefined);
      
      if (response.requiresVerification) {
        setPendingEmail(email);
        setPendingPassword(password); // Şifreyi sakla
        setShowVerification(true);
        return;
      }
      
      setUser(response.user);
      window.location.href = "/dashboard";
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    try {
      setIsLoading(true);
      await resendVerificationCode(pendingEmail);
      setError("A new verification email has been sent to your email.");
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const callbackUrl = encodeURIComponent(`${window.location.origin}/auth/callback`);
      const redirectUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/login/google?callback=${callbackUrl}`;
      window.location.href = redirectUrl;
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* reCAPTCHA Enterprise Script */}
      <Script
        src={`https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`}
        onLoad={() => {
          console.log('reCAPTCHA loaded');
          setRecaptchaLoaded(true);
        }}
        onError={() => {
          console.error('Failed to load reCAPTCHA');
          setError("Failed to load security verification. Please refresh the page.");
        }}
      />
      
      <div className="flex min-h-[calc(100vh-70px)] items-center justify-center p-4 mt-10">
        {showVerification ? (
          <VerificationForm
            email={pendingEmail}
            password={pendingPassword}
            onResend={handleResendCode}
            error={error}
            isLoading={isLoading}
          />
        ) : (
          <LoginForm
            onEmailSubmit={handleEmailSignIn}
            onRegisterSubmit={handleRegister}
            onGoogleClick={handleGoogleSignIn}
            error={error}
            isLoading={isLoading}
            setError={setError}
          />
        )}
      </div>
    </>
  );
}
