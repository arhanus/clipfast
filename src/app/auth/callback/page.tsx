"use client";
//TODO: BURADA KALDIM GIRIS YAPINCA STATE ERROR ALIYORUM
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { tokenStorage } from '@/lib/auth-functions';
import { useAuth } from '@/lib/store';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

console.log('=== Auth Callback Page Loaded ===');

export default function AuthCallback() {
  console.log('=== Auth Callback Component Rendered ===');
  
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    console.log('=== Auth Callback useEffect Started ===');
    
    // URL bilgilerini logla
    const fullUrl = window.location.href;
    const searchString = window.location.search;
    console.log('Full URL:', fullUrl);
    console.log('Search String:', searchString);
    
    // URL'den token'ı al
    const token = searchParams.get('token');
    console.log('Token from URL:', token);
    
    // URL'den error'u al
    const error = searchParams.get('error');
    console.log('Error from URL:', error);

    if (error) {
      console.error('Authentication Error:', error);
      toast({
        title: "Authentication Error",
        description: error,
        variant: "destructive"
      });
      window.location.href = `/auth/error?error=${encodeURIComponent(error)}`;
      return;
    }

    if (token) {
      console.log('=== Token Found, Setting Storage ===');
      try {
        // Token'ı kaydet
        tokenStorage.setToken(token);
        console.log('Token saved successfully');
        
        // Token'ın kaydedildiğini doğrula
        const savedToken = tokenStorage.getToken();
        console.log('Verified saved token:', savedToken);
        
        toast({
          title: "Success!",
          description: "You have successfully logged in.",
          className: "bg-green-500/70 text-zinc-800 border-green-600"
        });

        // Dashboard'a yönlendir
        console.log('Redirecting to dashboard...');
        window.location.href = '/dashboard';
      } catch (err) {
        console.error('Error saving token:', err);
        toast({
          title: "Error",
          description: "Failed to save authentication token",
          variant: "destructive"
        });
        window.location.href = '/login';
      }
    } else {
      console.log('=== No Token Found in URL ===');
      toast({
        title: "Authentication Error",
        description: "No authentication token received",
        variant: "destructive"
      });
      window.location.href = '/login';
    }
  }, [searchParams, setUser, toast]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">Authenticating...</h2>
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
        <p className="mt-4 text-muted-foreground">Processing authentication...</p>
        <p className="mt-2 text-sm text-muted-foreground">Please wait while we complete the process...</p>
      </div>
    </div>
  );
} 