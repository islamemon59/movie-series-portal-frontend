"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, Crown, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { useEffect, Suspense } from "react";
import type { Subscription } from "@/types";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for casual browsers",
    icon: Zap,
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
    description: "Most popular for movie lovers",
    icon: Crown,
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
    description: "Best value — save 33%",
    icon: Sparkles,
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

function PricingCardsInner() {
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

  return (
    <>
      {/* Active Subscription Banner */}
      {subscription && (
        <div className="max-w-lg mx-auto mb-12">
          <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 p-6 backdrop-blur-sm">
            <div className="absolute inset-0 bg-linear-to-r from-primary/10 via-transparent to-primary/10" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Crown className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">
                    Current Plan:{" "}
                    <span className="text-primary">{subscription.plan}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Renews{" "}
                    {new Date(
                      subscription.currentPeriodEnd,
                    ).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/10">
                  Active
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => cancelMutation.mutate()}
                  disabled={cancelMutation.isPending}
                >
                  {cancelMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Cancel"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <div
              key={plan.id}
              className={`group relative flex flex-col rounded-2xl border bg-card p-1 transition-all duration-300 hover:shadow-xl ${
                plan.popular
                  ? "border-primary/50 shadow-lg shadow-primary/5 scale-[1.02] md:scale-105"
                  : "border-border/50 hover:border-primary/30"
              }`}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <Badge className="bg-primary px-4 py-1 text-xs font-semibold tracking-wide shadow-lg shadow-primary/25">
                    MOST POPULAR
                  </Badge>
                </div>
              )}

              <div
                className={`flex flex-col flex-1 rounded-xl p-6 sm:p-8 ${
                  plan.popular ? "bg-linear-to-b from-primary/5 to-transparent" : ""
                }`}
              >
                {/* Plan header */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        plan.popular
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold tracking-tight">
                        {plan.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {plan.description}
                  </p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-5xl font-extrabold tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-base text-muted-foreground font-medium">
                      {plan.period}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <ul className="mb-8 flex-1 space-y-3.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          plan.popular
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </div>
                      <span className="text-sm leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                {plan.id === "free" ? (
                  <Button
                    className="w-full h-12 rounded-xl text-sm font-semibold"
                    variant="outline"
                    disabled
                  >
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    className={`w-full h-12 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      plan.popular
                        ? "shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30"
                        : ""
                    }`}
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
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function PricingCards() {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-130 animate-pulse rounded-2xl bg-muted/50"
            />
          ))}
        </div>
      }
    >
      <PricingCardsInner />
    </Suspense>
  );
}
