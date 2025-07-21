"use client";

import { useState } from "react";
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

export default function Login() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState(""); // Şifreyi sakla
  const { setUser } = useAuth();

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await loginUser(email, password);
      
      console.log("Login response:", response); // Debug için
      
      // Verification kontrolü
      if (response.requiresVerification) {
        console.log("Verification required, showing verification form");
        setPendingEmail(email);
        setPendingPassword(password); // Şifreyi sakla
        setShowVerification(true);
        return;
      }
      
      console.log("Login successful, redirecting to dashboard");
      setUser(response.user);
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login error:", error);
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      const response = await registerUser(email, password, name);
      
      console.log("Register response:", response); // Debug için
      
      // Verification kontrolü
      if (response.requiresVerification) {
        console.log("Verification required, showing verification form");
        setPendingEmail(email);
        setPendingPassword(password); // Şifreyi sakla
        setShowVerification(true);
        return;
      }
      
      console.log("Registration successful, redirecting to dashboard");
      setUser(response.user);
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Register error:", error);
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
  );
}
