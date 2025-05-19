"use client";

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AuthError() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  useEffect(() => {
    // Log the error for debugging
    console.error('Authentication Error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Authentication Error</AlertTitle>
          <AlertDescription>
            {error ? decodeURIComponent(error) : 'An unknown error occurred during authentication.'}
          </AlertDescription>
        </Alert>

        <div className="flex flex-col gap-2">
          <Button 
            onClick={() => router.push('/login')}
            className="w-full"
          >
            Return to Login
          </Button>
          <Button 
            variant="outline"
            onClick={() => router.push('/')}
            className="w-full"
          >
            Go to Homepage
          </Button>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          If you continue to experience issues, please contact support.
        </p>
      </div>
    </div>
  );
} 