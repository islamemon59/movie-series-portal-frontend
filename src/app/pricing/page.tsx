"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, Crown } from "lucide-react";
import { toast } from "sonner";
import { useEffect, Suspense } from "react";
import type { Subscription } from "@/types";

function PricingContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      toast.success("Subscription activated successfully!");
    }
    if (searchParams.get("cancelled") === "true") {
      toast.info("Payment was cancelled");
    }
  }, [searchParams]);

  const { data: subscription } = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await api.get<{ data: Subscription | null }>(
        "/payments/subscription",
      );
      return res.data.data;
    },
    enabled: !!session?.user,
  });

  const checkoutMutation = useMutation({
    mutationFn: async (plan: string) => {
      const res = await api.post<{ url: string }>("/payments/create-checkout", {
        plan,
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data.url) window.location.href = data.url;
    },
    onError: (
      error: Error & { response?: { data?: { message?: string } } },
    ) => {
      toast.error(error.response?.data?.message || "Failed to create checkout");
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post("/payments/cancel"),
    onSuccess: () => {
      toast.success("Subscription cancelled");
    },
  });

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      period: "forever",
      features: [
        "Browse all movies & series",
        "Read published reviews",
        "Search & filter content",
        "View ratings & trailers",
      ],
      popular: false,
    },
    {
      id: "MONTHLY",
      name: "Monthly",
      price: "$9.99",
      period: "/month",
      features: [
        "All free features",
        "Stream premium content",
        "Write reviews & comments",
        "Like & interact with community",
        "Ad-free experience",
        "Personal watchlist",
      ],
      popular: true,
    },
    {
      id: "YEARLY",
      name: "Yearly",
      price: "$79.99",
      period: "/year",
      features: [
        "All monthly features",
        "Save 33% vs monthly",
        "Early access to new titles",
        "Priority support",
        "Exclusive content",
      ],
      popular: false,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">Choose Your Plan</h1>
        <p className="text-muted-foreground mt-3 text-lg">
          Unlock premium features and start streaming today
        </p>
      </div>

      {subscription && (
        <div className="max-w-md mx-auto mb-8">
          <Card className="border-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  <span className="font-semibold">
                    Current Plan: {subscription.plan}
                  </span>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Renews on{" "}
                {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </p>
              <Button
                variant="destructive"
                size="sm"
                className="mt-3"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                Cancel Subscription
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={
              plan.popular ? "border-primary shadow-lg relative scale-105" : ""
            }
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                Most Popular
              </Badge>
            )}
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.id === "free" ? (
                <Button className="w-full" variant="outline" disabled>
                  Current Plan
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  disabled={
                    !!subscription ||
                    checkoutMutation.isPending ||
                    !session?.user
                  }
                  onClick={() => checkoutMutation.mutate(plan.id)}
                >
                  {checkoutMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {!session?.user
                    ? "Sign in to Subscribe"
                    : subscription
                      ? "Already Subscribed"
                      : `Subscribe ${plan.name}`}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense>
      <PricingContent />
    </Suspense>
  );
}
