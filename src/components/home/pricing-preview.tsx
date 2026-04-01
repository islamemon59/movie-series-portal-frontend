"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["Browse all titles", "Read reviews", "Basic search & filters"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Monthly",
    price: "$9.99",
    period: "/month",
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
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold">Choose Your Plan</h2>
        <p className="text-muted-foreground mt-2">
          Start free, upgrade when you&apos;re ready
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={plan.popular ? "border-primary shadow-lg relative" : ""}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                Most Popular
              </Badge>
            )}
            <CardHeader className="text-center">
              <CardTitle>{plan.name}</CardTitle>
              <div className="mt-2">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/pricing"
                className={buttonVariants({
                  className: "w-full",
                  variant: plan.popular ? "default" : "outline",
                })}
              >
                {plan.cta}
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
