"use client";

import { useState } from "react";
import { LoginForm } from "@/components/login-form";
import { loginUser, registerUser } from "@/lib/auth-functions";
import { useAuth } from "@/lib/store";

interface AuthError {
  message: string;
}

const getReadableErrorMessage = (error: AuthError) => {
  return error.message || 'An error occurred. Please try again';
};

export default function Login() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuth();

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await loginUser(email, password);  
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
      const response = await registerUser(email, password, name);
      setUser(response.user);
      window.location.href = "/dashboard";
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
      <LoginForm
        onEmailSubmit={handleEmailSignIn}
        onRegisterSubmit={handleRegister}
        onGoogleClick={handleGoogleSignIn}
        error={error}
        isLoading={isLoading}
        setError={setError}
      />
    </div>
  );
}
