import { useState } from "react";
import io from 'socket.io-client';
import { Button } from "./ui/button";
import axios from "axios";

export const PaymentButton = ({ planType }: { planType: string }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError(null);
      setProgress(0);

      console.log('Sending payment request...'); // Debug log
      
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/create-checkout-session`,
        {
          lookup_key: planType,
        },
        {
          withCredentials: true,
        }
      );

      console.log('Payment response:', response.data); // Debug log
      
      const { processId, sessionUrl } = response.data;

      if (sessionUrl) {
        // Doğrudan Stripe Checkout sayfasına yönlendir
        window.location.href = sessionUrl;
        return;
      }

      // WebSocket bağlantısı
      const socket = io(process.env.NEXT_PUBLIC_API_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling']
      });
      
      socket.on('connect', () => {
        console.log('WebSocket connected'); // Debug log
      });

      socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setError('Connection error');
        setLoading(false);
      });
      
      socket.on(`progress-${processId}`, (progressData) => {
        console.log('Progress update:', progressData); // Debug log
        
        if (progressData.error) {
          setError(progressData.status);
          setLoading(false);
          socket.disconnect();
          return;
        }

        setProgress(progressData.progress);
        
        if (progressData.url) {
          window.location.href = progressData.url;
        }
      });

      return () => {
        socket.disconnect();
      };

    } catch (err) {
      if (axios.isAxiosError(err)) {
        console.error('Axios error:', err.response?.data); // Debug log
        if (err.response?.data.redirectUrl) {
          window.location.href = err.response.data.redirectUrl;
          return;
        }
        setError(err.response?.data.error || 'Payment failed');
      } else {
        console.error('Unknown error:', err); // Debug log
        setError('An unexpected error occurred');
      }
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button 
        onClick={handlePayment}
        disabled={loading}
        className="w-full"
      >
        {loading ? `Processing (${progress}%)` : 'Subscribe Now'}
      </Button>
      {error && (
        <div className="text-red-500 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};