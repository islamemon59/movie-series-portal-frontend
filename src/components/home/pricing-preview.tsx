"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Crown, Sparkles } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    icon: Zap,
    features: ["Browse all titles", "Read reviews", "Basic search & filters"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Monthly",
    price: "$9.99",
    period: "/month",
    icon: Crown,
    features: [
      "All free features",
      "Stream premium content",
      "Write reviews & comments",
      "Ad-free experience",
    ],
    cta: "Subscribe Monthly",
    popular: true,
  },
  {
    name: "Yearly",
    price: "$79.99",
    period: "/year",
    icon: Sparkles,
    features: [
      "All monthly features",
      "Save 33%",
      "Early access to new titles",
      "Priority support",
    ],
    cta: "Subscribe Yearly",
    popular: false,
  },
];

export function PricingPreview() {
  return (
    <section className="container mx-auto px-4">
      <div className="text-center mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3">
          Pricing
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight">
          Choose Your Plan
        </h2>
        <p className="text-muted-foreground mt-2">
          Start free, upgrade when you&apos;re ready
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <div
              key={plan.name}
              className={`group relative flex flex-col rounded-2xl border bg-card p-1 transition-all duration-300 hover:shadow-lg ${
                plan.popular
                  ? "border-primary/50 shadow-md shadow-primary/5 scale-[1.02]"
                  : "border-border/50 hover:border-primary/30"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <Badge className="bg-primary px-4 py-1 text-xs font-semibold tracking-wide shadow-lg shadow-primary/25">
                    MOST POPULAR
                  </Badge>
                </div>
              )}
              <div
                className={`flex flex-col flex-1 rounded-xl p-6 ${
                  plan.popular
                    ? "bg-linear-to-b from-primary/5 to-transparent"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      plan.popular
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{plan.name}</h3>
                </div>
                <div className="mb-6">
                  <span className="font-display text-4xl font-extrabold tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-3 mb-6 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          plan.popular
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </div>
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/pricing"
                  className={buttonVariants({
                    className: `w-full h-11 rounded-xl font-semibold ${
                      plan.popular
                        ? "shadow-md shadow-primary/20"
                        : ""
                    }`,
                    variant: plan.popular ? "default" : "outline",
                  })}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
