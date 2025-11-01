"use client"

import { useState, useEffect } from "react"
import { Check, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { PaymentButton } from "@/components/PaymentButton"
import api from "@/lib/axios"

const plans = [
  {
    name: "Starter",
    monthlyPrice: 19,
    originalMonthlyPrice: 38,
    yearlyPrice: 182.40,
    originalYearlyPrice: 364.80,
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
    originalMonthlyPrice: 68,
    yearlyPrice: 326.40,
    originalYearlyPrice: 654.80,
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
    originalMonthlyPrice: 118,
    yearlyPrice: 566.4,
    originalYearlyPrice: 1132.8,
    description: "For professional creators and larger teams",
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
]

const getDisplayPrice = (plan: (typeof plans)[0], interval: "monthly" | "yearly") => {
  if (interval === "monthly") {
    return plan.monthlyPrice
  }
  return Number((plan.yearlyPrice / 12).toFixed(2))
}

const getOriginalPrice = (plan: (typeof plans)[0], interval: "monthly" | "yearly") => {
  if (interval === "monthly") {
    return plan.originalMonthlyPrice
  }
  return Number((plan.originalYearlyPrice / 12).toFixed(2))
}

const PricingPage = () => {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly")
  const [loading, setLoading] = useState(false)
  const [currentPlan, setCurrentPlan] = useState<string | null>(null)

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/get-user`, {
          validateStatus: (status) => status < 500,
        })

        if (response.status === 401 || !response.data?.user?.plan?.planLookupKey) {
          setCurrentPlan(null)
          return
        }

        setCurrentPlan(response.data.user.plan.planLookupKey)
      } catch {
        setCurrentPlan(null)
      }
    }

    fetchCurrentPlan()
  }, [])

  const handlePaymentStart = () => {
    setLoading(true)
  }

  return (
    <div className="min-h-screen">
      <div className="pt-24 pb-16 px-4 w-full max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16">
          {/* Limited Time Deal Banner */}
          <div className="inline-flex mr-4 items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white mb-6 animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-bold">🔥 LIMITED TIME DEAL - 50% OFF</span>
            <Sparkles className="w-4 h-4" />
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Choose your plan</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            <span className=" bg-clip-text">
              Automate Your Content
            </span>
            <br />
            <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
              Start Monetizing
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Transform your content creation workflow with AI-powered tools designed for modern creators
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="relative  rounded-xl p-1 shadow-sm border">
            <div className="flex gap-1">
              <button
                onClick={() => setInterval("monthly")}
                className={cn(
                  "relative px-6 py-3 rounded-lg text-sm font-semibold ",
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const planId = interval === "monthly" ? plan.priceId.monthly : plan.priceId.yearly
            const isCurrentPlan = currentPlan === planId

            return (
              <div
                key={plan.name}
                className={cn(
                  "relative rounded-2xl transition-all duration-300 hover:scale-[1.02] border",
                
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center">
                    <div className="bg-gradient-to-r from-primary to-emerald-500 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                      Most Popular
                    </div>
                  </div>
                )}

                <div className="p-8">
                  {/* Plan Header */}
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <p className="leading-relaxed">{plan.description}</p>
                  </div>

                  {/* Pricing */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="text-lg text-gray-500 line-through">
                        ${getOriginalPrice(plan, interval)}
                      </div>
                      <div className="bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold">
                        50% OFF
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold text-green-600">${getDisplayPrice(plan, interval)}</span>
                      <span className="font-medium">/month</span>
                    </div>
                    {interval === "yearly" && (
                      <p className="text-sm mt-2">Billed ${plan.yearlyPrice} yearly</p>
                    )}
                  </div>

                  {/* Features */}
                  <div className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={feature} className="flex items-start gap-3">
                        {featureIndex === 0 ? (
                          <div className="w-full">
                            <div className="flex items-center gap-2 p-3 rounded-lg border border-primary/10 bg-primary/10">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <span className="font-semibold text-primary">{feature} credits per month</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 ml-3">Means one of the following:</p>
                          </div>
                        ) : (
                          <>
                            <div className="flex-shrink-0 w-5 h-5 bg-green-300 rounded-full flex items-center justify-center mt-0.5">
                              <Check className="w-3 h-3 text-green-900" />
                            </div>
                            <span className="text-gray-700 dark:text-gray-300 leading-relaxed">~{feature}</span>
                          </>
                        )}
                      </div>
                    ))}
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
            )
          })}
        </div>

        {/* Bottom Section */}
        <div className="text-center mt-8">
          <div className="flex justify-center items-center gap-8 text-sm text-gray-500">
            <span>✓ No hidden fees</span>
            <span>✓ Cancel anytime</span>
            <span>✓ Secure payments</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PricingPage
