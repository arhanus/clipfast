"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { useToast } from "@/hooks/use-toast";
import { loginUser, registerUser, signInWithGoogle, getUser } from "@/lib/auth-functions";
import { useAuth } from "@/lib/store";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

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
  const { setUser } = useAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log("Firebase user detected in login page");
          const userData = await getUser();
          if (userData) {
            console.log("User data retrieved, redirecting to dashboard");
            setUser(userData);
            router.push("/dashboard");
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    });

    return () => unsubscribe();
  }, [setUser, router]);

  const handleEmailSignIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError("");
      
      console.log("Attempting login with email");
      const response = await loginUser(email, password);
      
      console.log("Login successful, setting user data");
      setUser(response.user);
      
      toast({
        title: "Success!",
        description: "You have successfully logged in.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      
      console.log("Redirecting to dashboard after login");
      window.location.href = "/dashboard";
      return;
    } catch (error) {
      console.error("Login error in component:", error);
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      setError("");
      
      console.log("Attempting registration");
      const response = await registerUser(email, password, name);
      
      console.log("Registration successful, setting user data");
      setUser(response.user);
      
      toast({
        title: "Account created!",
        description: "Your account has been created successfully.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      
      console.log("Redirecting to dashboard after registration");
      window.location.href = "/dashboard";
      return;
    } catch (error) {
      console.error("Registration error in component:", error);
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      setError("");
      
      console.log("Attempting Google sign in");
      const response = await signInWithGoogle();
      
      console.log("Google sign in successful, setting user data");
      setUser(response.user);
      
      toast({
        title: "Success!",
        description: "You have successfully logged in with Google.",
        className: "bg-green-500 text-zinc-800 border-green-600"
      });
      
      console.log("Redirecting to dashboard after Google sign in");
      window.location.href = "/dashboard";
      return;
    } catch (error) {
      console.error("Google sign in error in component:", error);
      setError(getReadableErrorMessage(error as AuthError));
    } finally {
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
