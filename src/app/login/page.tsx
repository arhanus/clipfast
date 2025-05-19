"use client";

import { useState } from "react";
import { LoginForm } from "@/components/login-form";
import { useToast } from "@/hooks/use-toast";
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
  const { toast } = useToast();
  const { setUser } = useAuth();

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await loginUser(email, password);
      
      setUser(response.user);
      
      toast({
        title: "Success!",
        description: "You have successfully logged in.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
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
      
      toast({
        title: "Account created!",
        description: "Your account has been created successfully.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      window.location.href = "/dashboard";
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      console.log('=== Google Sign In Process Started ===');
      setIsLoading(true);
      
      // Production ve development için farklı callback URL'leri
      const isProduction = process.env.NODE_ENV === 'production';
      const callbackUrl = isProduction 
        ? encodeURIComponent('https://clipfast.vercel.app/auth-callback')
        : encodeURIComponent(`${window.location.origin}/auth-callback`);
      
      const redirectUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/login/google?callback=${callbackUrl}`;
      
      console.log('Current Origin:', window.location.origin);
      console.log('Callback URL:', callbackUrl);
      console.log('Full Redirect URL:', redirectUrl);
      console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);
      console.log('Is Production:', isProduction);
      
      // Redirect öncesi son kontrol
      console.log('Redirecting to:', redirectUrl);
      window.location.href = redirectUrl;
    } catch (error) {
      console.error('Google Sign In error:', error);
      setError(getReadableErrorMessage(error as AuthError));
      setIsLoading(false);
    }
  };


  return (
    <div className="flex min-h-[calc(100vh-70px)] items-center justify-center p-4">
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
