"use client";

import { useState, useEffect } from "react";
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

// Debug fonksiyonu - token kontrolü
const checkAuthToken = () => {
  console.log("Checking auth token...");
  // LocalStorage kontrolü
  const localToken = localStorage.getItem('authToken');
  console.log("LocalStorage token:", localToken);
  
  // Cookie kontrolü
  const cookies = document.cookie.split(';');
  console.log("All cookies:", cookies);
  
  // Authorization header için kullanılacak token
  let token = localToken;
  if (!token) {
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith('token=')) {
        token = cookie.substring('token='.length);
        break;
      }
    }
  }
  
  console.log("Final token to be used in requests:", token);
  return token;
};

export default function Login() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const { toast } = useToast();
  const { setUser } = useAuth();
  
  // Debug bilgileri için useEffect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = checkAuthToken();
      setDebugInfo({
        token: token ? `${token.substring(0, 10)}...` : 'No token', 
        localStorage: !!localStorage.getItem('authToken'),
        cookieExists: document.cookie.includes('token='),
        origin: window.location.origin,
        api: process.env.NEXT_PUBLIC_API_URL
      });
    }
  }, []);

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      console.log("Starting login process...");
      const response = await loginUser(email, password);
      console.log("Login response:", response);
      
      setUser(response.user);
      
      // Login sonrası token kontrolü
      setTimeout(() => {
        const token = checkAuthToken();
        console.log("Token after login:", token ? `${token.substring(0, 10)}...` : 'No token');
      }, 500);
      
      toast({
        title: "Success!",
        description: "You have successfully logged in.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      
      // Yönlendirme öncesi kısa bekleme
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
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
      console.log("Starting registration process...");
      const response = await registerUser(email, password, name);
      console.log("Registration response:", response);
      
      setUser(response.user);
      
      // Registration sonrası token kontrolü
      setTimeout(() => {
        const token = checkAuthToken();
        console.log("Token after registration:", token ? `${token.substring(0, 10)}...` : 'No token');
      }, 500);
      
      toast({
        title: "Account created!",
        description: "Your account has been created successfully.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      
      // Yönlendirme öncesi kısa bekleme
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } catch (error) {
      console.error("Registration error:", error);
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      // Google ile login sayfaya yönlendir
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/login/google?callback=${window.location.origin}/auth/google-callback`;
    } catch (error) {
      setError(getReadableErrorMessage(error as AuthError));
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-70px)] items-center justify-center p-4">
      {/* Debug bilgisi - sadece geliştirme için */}
      {debugInfo && (
        <div className="w-full max-w-md mb-4 p-4 bg-slate-100 rounded-md text-xs overflow-auto">
          <h3 className="font-bold mb-2">Debug Info:</h3>
          <pre className="whitespace-pre-wrap">{JSON.stringify(debugInfo, null, 2)}</pre>
        </div>
      )}
      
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
