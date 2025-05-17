"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/store";

interface DebugInfo {
  jsonContent?: string;
  error?: string;
  parsedData?: any;
}

export default function GoogleCallback() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<DebugInfo>({});
  const { setUser } = useAuth();

  useEffect(() => {
    try {
      // Sayfadaki JSON verisini almaya çalış
      console.log("Google auth callback loading");
      const jsonContent = document.body.textContent || "";
      console.log("Raw content:", jsonContent.substring(0, 100) + "...");
      
      setDebugInfo({
        jsonContent: jsonContent.substring(0, 100) + "..."
      });
      
      if (jsonContent.trim()) {
        try {
          const data = JSON.parse(jsonContent);
          setDebugInfo(prev => ({
            ...prev,
            parsedData: data
          }));
          
          console.log("Parsed data:", data);
          
          if (data.success && data.user && data.token) {
            console.log("Valid auth data found");
            
            // User state güncelle
            setUser(data.user);
            
            // LocalStorage'a token'ı kaydet
            localStorage.setItem('authToken', data.token);
            
            // Token'ı cookie olarak kaydet
            document.cookie = `token=${data.token}; path=/; max-age=2592000`; // 30 gün
            
            // Dashboard'a yönlendirme öncesi cookie'nin set edilmesini bekle
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 1000);
          } else {
            const errorMsg = "Invalid authentication response";
            console.error(errorMsg, data);
            setError(errorMsg);
          }
        } catch (e) {
          const errorMsg = "Failed to parse authentication response";
          console.error(errorMsg, e);
          setError(errorMsg);
          setDebugInfo(prev => ({
            ...prev,
            error: errorMsg
          }));
        }
      } else {
        const errorMsg = "No authentication data received";
        console.error(errorMsg);
        setError(errorMsg);
        setDebugInfo(prev => ({
          ...prev,
          error: errorMsg
        }));
      }
    } catch (e) {
      const errorMsg = "An error occurred during authentication";
      console.error(errorMsg, e);
      setError(errorMsg);
      setDebugInfo(prev => ({
        ...prev,
        error: String(e)
      }));
    } finally {
      setIsProcessing(false);
    }
  }, [setUser]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
        {isProcessing ? (
          <div className="text-center">
            <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-medium">Completing authentication, please wait...</p>
          </div>
        ) : error ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-red-600 mb-2">Authentication Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <a href="/login" className="inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
              Return to Login
            </a>
            
            {/* Debug bilgileri - sadece geliştirme amaçlı */}
            <div className="mt-6 text-left bg-gray-100 p-4 rounded-md">
              <h3 className="font-semibold mb-2">Debug Info:</h3>
              <pre className="text-xs overflow-auto whitespace-pre-wrap max-h-48">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-green-600 mb-2">Authentication Successful</h2>
            <p className="text-gray-600 mb-4">You are being redirected to the dashboard...</p>
          </div>
        )}
      </div>
    </div>
  );
} 