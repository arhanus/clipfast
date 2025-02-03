"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const { toast } = useToast();
  const { setUser, setToken } = useAuth();

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await loginUser(email, password);
      
      setUser(response.user);
      setToken(response.token);
      
      document.cookie = `sessionId=${response.token}; path=/; max-age=2592000; SameSite=Lax`;
      
      toast({
        title: "Success!",
        description: "You have successfully logged in.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      router.push("/dashboard");
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await registerUser(email, password);
      
      setUser(response.user);
      setToken(response.token);
      
      document.cookie = `sessionId=${response.token}; path=/; max-age=2592000; SameSite=Lax`;
      
      toast({
        title: "Account created!",
        description: "Your account has been created successfully.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      router.push("/dashboard");
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/login/google?callback=${window.location.origin}/dashboard`;
      toast({
        title: "Success!",
        description: "You have successfully signed in.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <LoginForm 
        onEmailSubmit={handleEmailSignIn}
        onRegisterSubmit={handleRegister}
        onGoogleClick={handleGoogleSignIn}
        error={error}
        isLoading={isLoading}
      />
    </div>
  );
}
