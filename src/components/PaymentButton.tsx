import { useState } from "react";
import { Button } from "./ui/button";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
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
  const handlePayment = async () => {
    try {
      if(currentPlan === null) {
        router.push('/login');
        return;
      }
      onPaymentStart();
      setError(null);

      console.log('Plan type being sent:', planType);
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

      console.log('Payment response:', response.data);
      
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
          "w-full",
        )}
      >
        {isCurrentPlan ? "Current Plan" : "Subscribe"}
      </Button>
      {error && (
        <div className="text-red-500 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};