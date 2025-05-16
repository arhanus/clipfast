"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { useToast } from "@/hooks/use-toast";
import { loginUser, registerUser, getUser } from "@/lib/auth-functions";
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
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { setUser } = useAuth();

  // Yönlendirme için useEffect
  useEffect(() => {
    if (shouldRedirect) {
      const checkAuthAndRedirect = async () => {
        try {
          // getUser ile authentication durumunu kontrol et
          const userData = await getUser();
          if (userData) {
            router.push("/dashboard");
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          setShouldRedirect(false);
        }
      };

      checkAuthAndRedirect();
    }
  }, [shouldRedirect, router]);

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

      // Yönlendirme için flag'i set et
      setShouldRedirect(true);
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

      // Yönlendirme için flag'i set et
      setShouldRedirect(true);
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      // Sadece API URL'ine yönlendir
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/login/google?callback=${window.location.origin}/dashboard`;
    } catch (error) {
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
