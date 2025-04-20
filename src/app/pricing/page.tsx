"use client";

import React, { useState, useEffect } from 'react'
import { Check } from "lucide-react";
import { cn } from '@/lib/utils';
import { PaymentButton } from '@/components/PaymentButton';
import axios from 'axios';

const plans = [
  {
    name: "Starter",
    monthlyPrice: 14.99,
    yearlyPrice: 143.90, // ~20% discount
    description: "Perfect for content creators just getting started",
    features: [
      "1,000",
      "15 Voiceover Story Videos",
      "12h Video to Clips", 
      "50 Split Screen Videos",
      "13h Auto Captions",
      "33 AI Image Generations",
      "33 AI Voiceover Generations"
    ],
    popular: false,
    buttonText: "Get Started",
    priceId: {
      monthly: "starter_monthly",
      yearly: "starter_yearly"
    }
  },
  {
    name: "Pro",
    monthlyPrice: 24.99,
    yearlyPrice: 239.90,
    description: "Ideal for growing creators and small teams",
    features: [
      "2,000",
      "30 Voiceover Story Videos", 
      "24h Video to Clips",
      "100 Split Screen Videos",
      "26h Auto Captions",
      "66 AI Image Generations",
      "66 AI Voiceover Generations"
    ],
    popular: true,
    buttonText: "Get Pro",
    priceId: {
      monthly: "pro_monthly",
      yearly: "pro_yearly"
    }
  },
  {
    name: "Business",
    monthlyPrice: 47.99,
    yearlyPrice: 460.70,
    description: "For professional creators and larger teams",
    features: [
      "4,000",
      "60 Voiceover Story Videos",
      "48h Video to Clips",
      "200 Split Screen Videos",
      "52h Auto Captions", 
      "132 AI Image Generations",
      "132 AI Voiceover Generations"
    ],
    popular: false,
    buttonText: "Get Business",
    priceId: {
      monthly: "business_monthly",
      yearly: "business_yearly" 
    }
  }
];

// Fiyat gösterimi için yardımcı fonksiyon
const getDisplayPrice = (plan: typeof plans[0], interval: 'monthly' | 'yearly') => {
  if (interval === 'monthly') {
    return plan.monthlyPrice;
  }
  // Yıllık fiyatı 12'ye bölerek aylık fiyatı hesapla
  return Number((plan.yearlyPrice / 12).toFixed(2));
};

const PricingPage = () => {
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  console.log(currentPlan)
  console.log(currentPlan);
  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/get-user`,
          { 
            withCredentials: true,
            validateStatus: (status) => status < 500 // 500'den küçük tüm status kodlarını kabul et
          }
        );
        
        // Eğer kullanıcı giriş yapmamışsa veya plan bilgisi yoksa sessizce devam et
        if (response.status === 401 || !response.data?.user?.plan?.planLookupKey) {
          setCurrentPlan(null);
          return;
        }

        setCurrentPlan(response.data.user.plan.planLookupKey);
      } catch {
        // Hata durumunda sessizce devam et
        setCurrentPlan(null);
      }
    };

    fetchCurrentPlan();
  }, []);

  const handlePaymentStart = () => {
    setLoading(true);
  };

  return (
    <div className="pt-36 px-4 w-full xl:w-4/6 mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-center mb-12"><span className="text-primary">AUTOMATE</span> YOUR CONTENT AND START <span className="text-primary">EARNING $$$</span></h1>
        <div className="flex justify-center gap-2 mb-8">
          <div className="bg-secondary p-1 rounded-lg flex gap-2 font-bold">
            <button
              onClick={() => setInterval('monthly')}
              className={cn(
                "px-4 py-1 rounded-md transition-colors",
                interval === 'monthly' 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-secondary-foreground/10"
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setInterval('yearly')}
              className={cn(
                "px-4 py-1 rounded-md transition-colors flex items-center gap-2",
                interval === 'yearly' 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-secondary-foreground/10"
              )}
            >
              Yearly
              <span className={`text-xs px-2 py-0.5 rounded-full ${interval === 'yearly' ? 'bg-secondary/20 text-secondary' : 'bg-primary/10 text-primary'}`}>
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const planId = interval === 'monthly' ? plan.priceId.monthly : plan.priceId.yearly;
            const isCurrentPlan = currentPlan === planId;

            return (
              <div 
                key={plan.name}
                className={cn(
                  "relative rounded-xl border bg-card p-6",
                  plan.popular && "border-primary shadow-lg"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-0 right-0 mx-auto w-32 rounded-full bg-primary px-3 py-1 text-center text-sm text-primary-foreground">
                    Most Popular
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                </div>

                <div className="mb-4">
                  <span className="text-4xl font-bold">
                    ${getDisplayPrice(plan, interval)}
                  </span>
                  <span className="text-muted-foreground">
                    /mo
                  </span>
                  {interval === 'yearly' && (
                    <div className="text-sm text-muted-foreground mt-1">
                      Billed ${plan.yearlyPrice} yearly
                    </div>
                  )}
                </div>

                <div className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={feature} className="flex items-center gap-2">
                      {index === 0 ? (
                      <span className="flex items-center text-primary bg-primary/10 px-2 py-1 rounded-full text-sm gap-1">{feature} credits per month</span>
                      )
                      :
                      (
                      <>
                      <Check className="h-4 w-4 text-primary" />
                      <span className="text-sm">~{feature}</span>
                      </>)}
                    </div>
                  ))}
                </div>

                <PaymentButton 
                  planType={planId}
                  loading={loading}
                  onPaymentStart={handlePaymentStart}
                  isCurrentPlan={isCurrentPlan}
                  currentPlan={currentPlan}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )
}

export default PricingPage