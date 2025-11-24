"use client";

import { useState, useEffect } from "react";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { PaymentButton } from "@/components/PaymentButton";
import api from "@/lib/axios";

const plans = [
  {
    name: "Starter",
    monthlyPrice: 19,
    yearlyPrice: 182.4,
    description: "Perfect for content creators just getting started",
    features: [
      "1,000",
      "10 Veo3 Videos",
      "15 Voiceover Story Videos",
      "40 Split Screen Videos",
      "4.5 Hours Smart Video Clipping",
      "100 AI Auto Captions Video",
      "100 AI Images",
      "40 Minutes AI Voiceover",
    ],
    popular: false,
    buttonText: "Get Started",
    priceId: {
      monthly: "starter_monthly_2",
      yearly: "starter_yearly_2",
    },
  },
  {
    name: "Pro",
    monthlyPrice: 34,
    yearlyPrice: 326.4,
    description: "Ideal for growing creators and small teams",
    features: [
      "2,000",
      "20 Veo3 Videos",
      "30 Voiceover Story Videos",
      "80 Split Screen Videos",
      "9 Hours Smart Video Clipping",
      "200 AI Auto Captions",
      "200 AI Images",
      "80 Minutes AI Voiceover",
    ],
    popular: true,
    buttonText: "Get Pro",
    priceId: {
      monthly: "pro_monthly_2",
      yearly: "pro_yearly_2",
    },
  },
  {
    name: "Business",
    monthlyPrice: 59,
    yearlyPrice: 566.4,
    description: "For the professional creators and larger teams",
    features: [
      "4,000",
      "40 Veo3 Videos",
      "60 Voiceover Story Videos",
      "160 Split Screen Videos",
      "18 Hours Smart Video Clipping",
      "400 AI Auto Captions",
      "400 AI Images",
      "160 Minutes AI Voiceover",
    ],
    popular: false,
    buttonText: "Get Business",
    priceId: {
      monthly: "business_monthly_2",
      yearly: "business_yearly_2",
    },
  },
];

const getDisplayPrice = (
  plan: (typeof plans)[0],
  interval: "monthly" | "yearly"
) => {
  if (interval === "monthly") {
    return plan.monthlyPrice;
  }
  return Number((plan.yearlyPrice / 12).toFixed(4));
};

interface PricingContentProps {
  compact?: boolean; // Dialog için daha kompakt görünüm
  showHeader?: boolean; // Header'ı göster/gizle
  headerTitle?: string; // Custom header title
  headerDescription?: string; // Custom header description
}

export function PricingContent({
  compact = false,
  showHeader = true,
  headerTitle,
  headerDescription,
}: PricingContentProps) {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await api.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/get-user`,
          {
            validateStatus: (status) => status < 500,
          }
        );

        if (
          response.status === 401 ||
          !response.data?.user?.plan?.planLookupKey
        ) {
          setCurrentPlan(null);
          return;
        }

        setCurrentPlan(response.data.user.plan.planLookupKey);
      } catch {
        setCurrentPlan(null);
      }
    };

    fetchCurrentPlan();
  }, []);

  const handlePaymentStart = () => {
    setLoading(true);
  };

  return (
    <div
      className={cn("w-full", compact ? "max-w-6xl" : "max-w-7xl", "mx-auto")}
    >
      {/* Header Section */}
      {showHeader && (
        <div className={"text-center mb-8"}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {headerTitle || "Choose your plan"}
            </span>
          </div>

          <h1
            className={cn(
              "font-bold tracking-tight mb-6",
              compact
                ? "text-2xl md:text-3xl"
                : "text-4xl md:text-5xl lg:text-6xl"
            )}
          >
            {headerTitle ? (
              <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                {headerTitle}
              </span>
            ) : (
              <>
                <span className="bg-clip-text">Automate Your Content</span>
                <br />
                <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                  Start Monetizing
                </span>
              </>
            )}
          </h1>

          <p
            className={cn(
              "text-gray-600 mx-auto leading-relaxed",
              compact ? "text-base max-w-2xl" : "text-xl max-w-2xl"
            )}
          >
            {headerDescription ||
              "Transform your content creation workflow with AI-powered tools designed for modern creators"}
          </p>
        </div>
      )}

      {currentPlan && (
        <div className="mx-auto mb-6 w-fit">
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary/10 to-emerald-500/10 border border-primary/20 rounded-lg">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                First time? Use code{" "}
                <span className="font-bold text-primary">WELCOME20</span> for
                20% off first month!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Billing Toggle */}
      <div className={cn("flex justify-center", compact ? "mb-8" : "mb-12")}>
        <div className="relative rounded-xl p-1 shadow-sm border">
          <div className="flex gap-1">
            <button
              onClick={() => setInterval("monthly")}
              className={cn(
                "relative px-6 py-3 rounded-lg text-sm font-semibold",
                interval === "monthly" && "bg-primary text-white"
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setInterval("yearly")}
              className={cn(
                "relative px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2",
                interval === "yearly" && "bg-primary text-white"
              )}
            >
              Yearly
              <span className="px-2 py-0.5 text-xs font-bold bg-gradient-to-r from-primary to-emerald-500 text-white rounded-full border border-green-400">
                Save 20%
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div
        className={cn(
          "grid gap-8 mx-auto",
          compact
            ? "grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl"
            : "grid-cols-1 lg:grid-cols-3 max-w-5xl"
        )}
      >
        {plans.map((plan) => {
          const planId =
            interval === "monthly" ? plan.priceId.monthly : plan.priceId.yearly;
          const isCurrentPlan = currentPlan === planId;

          return (
            <div
              key={plan.name}
              className={cn(
                "relative rounded-2xl transition-all duration-300 hover:scale-[1.02] border",
                compact && "hover:scale-[1.01]"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-0 right-0 flex justify-center">
                  <div className="bg-gradient-to-r from-primary to-emerald-500 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                    Most Popular
                  </div>
                </div>
              )}

              <div className={cn("p-8", compact && "p-6")}>
                {/* Plan Header */}
                <div className={cn(compact ? "mb-6" : "mb-8")}>
                  <h3
                    className={cn(
                      "font-bold mb-2",
                      compact ? "text-xl" : "text-2xl"
                    )}
                  >
                    {plan.name}
                  </h3>
                  <p className={cn("leading-relaxed", compact && "text-sm")}>
                    {plan.description}
                  </p>
                </div>

                {/* Pricing */}
                <div className={cn(compact ? "mb-6" : "mb-8")}>
                  <div className="flex items-baseline gap-2">
                    <span
                      className={cn(
                        "font-bold",
                        compact ? "text-3xl" : "text-5xl"
                      )}
                    >
                      ${getDisplayPrice(plan, interval)}
                    </span>
                    <span className="font-medium">/month</span>
                  </div>
                  {interval === "yearly" && (
                    <p className={cn("mt-2", compact ? "text-xs" : "text-sm")}>
                      Billed ${plan.yearlyPrice} yearly
                    </p>
                  )}
                </div>

                {/* Features */}
                <div className={cn("space-y-4", compact ? "mb-6" : "mb-8")}>
                  {(compact ? plan.features.slice(0, 4) : plan.features).map(
                    (feature, featureIndex) => (
                      <div key={feature} className="flex items-start gap-3">
                        {featureIndex === 0 ? (
                          <div className="w-full">
                            <div className="flex items-center gap-2 p-3 rounded-lg border border-primary/10 bg-primary/10">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <span
                                className={cn(
                                  "font-semibold text-primary",
                                  compact && "text-sm"
                                )}
                              >
                                {feature} credits per month
                              </span>
                            </div>
                            {!compact && (
                              <p className="text-xs text-muted-foreground mt-2 ml-3">
                                Means one of the following:
                              </p>
                            )}
                          </div>
                        ) : (
                          <>
                            <div
                              className={cn(
                                "flex-shrink-0 bg-green-300 rounded-full flex items-center justify-center mt-0.5",
                                compact ? "w-4 h-4" : "w-5 h-5"
                              )}
                            >
                              <Check
                                className={cn(
                                  "text-green-900",
                                  compact ? "w-2.5 h-2.5" : "w-3 h-3"
                                )}
                              />
                            </div>
                            <span
                              className={cn(
                                "text-gray-700 dark:text-gray-300 leading-relaxed",
                                compact && "text-sm"
                              )}
                            >
                              ~{feature}
                            </span>
                          </>
                        )}
                      </div>
                    )
                  )}
                  {compact && plan.features.length > 4 && (
                    <p className="text-xs text-gray-500 ml-6">
                      + {plan.features.length - 4} more features
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <PaymentButton
                  planType={planId}
                  loading={loading}
                  onPaymentStart={handlePaymentStart}
                  isCurrentPlan={isCurrentPlan}
                  currentPlan={currentPlan}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Section */}
      <div className={cn("text-center", compact ? "mt-6" : "mt-8")}>
        <div
          className={cn(
            "flex justify-center items-center gap-8 text-gray-500",
            compact ? "text-xs gap-6" : "text-sm"
          )}
        >
          <span>✓ No hidden fees</span>
          <span>✓ Cancel anytime</span>
          <span>✓ Secure payments</span>
        </div>
      </div>
    </div>
  );
}
