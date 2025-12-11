import { useState } from "react";
import { Button } from "./ui/button";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { usePostHog } from "posthog-js/react";

export const PaymentButton = ({ 
  planType, 
  loading,
  onPaymentStart,
  isCurrentPlan = false,
  currentPlan
}: { 
  planType: string;
  loading: boolean;
  onPaymentStart: () => void;
  isCurrentPlan?: boolean;
  currentPlan: string | null;
}) => {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const posthog = usePostHog();
  const isPro = planType.includes("pro")
  
  const handlePayment = async () => {
    try {
      if(currentPlan === null) {
        router.push('/login');
        return;
      }
      
      // PostHog event: Checkout başlatıldı
      if (posthog) {
        posthog.capture('checkout_initiated', {
          plan_type: planType,
          plan_tier: planType.includes('starter') ? 'starter' : 
                     planType.includes('pro') ? 'pro' : 
                     planType.includes('business') ? 'business' : 'unknown',
          billing_interval: planType.includes('monthly') ? 'monthly' : 'yearly',
          timestamp: new Date().toISOString(),
        })
      }
      
      onPaymentStart();
      setError(null);

      const lookup_key = planType;
      
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/create-checkout-session`,
        {
          lookup_key,
        },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const { sessionUrl } = response.data;
      
      if (sessionUrl) {
        window.location.href = sessionUrl;
      }
    } catch (err) {
      if (isAxiosError(err)) {
        console.error('Axios error:', err.response?.data);
        if (err.response?.data.redirectUrl) {
          window.location.href = err.response.data.redirectUrl;
          return;
        }
        setError(err.response?.data.error || 'Payment failed');
      } else {
        console.error('Unknown error:', err);
        setError('An unexpected error occurred');
      }
    }
  };

  return (
    <div className="space-y-2">
      <Button 
        onClick={handlePayment}
        disabled={loading || isCurrentPlan}
        className={cn(
          "w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 h-11 border",
          isPro && "bg-primary dark:bg-primary text-white hover:bg-primary/90 dark:hover:bg-primary/90"
        )}
      >
        {isCurrentPlan ? "Current Plan" : isPro ? "Get Pro" : planType.includes("business") ? "Get Business" : "Get Starter"}
      </Button>
      {error && (
        <div className="text-red-500 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};