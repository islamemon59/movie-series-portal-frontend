"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { BarChartCard, DonutChartCard, TrendLineCard } from "@/components/dashboard/simple-charts";
import { RoleRequiredState, SignInRequiredState } from "@/components/ui/access-state";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import type { DashboardStats, SubscriptionAnalytics } from "@/types";

interface TopMedia {
  id: string;
  title: string;
  avgRating: number;
  _count: { reviews: number };
}

export default function AdminPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role as string | undefined;
  const { data: stats } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardStats }>("/admin/dashboard");
      return res.data.data;
    },
    enabled: role === "ADMIN",
  });

  const { data: subAnalytics } = useQuery({
    queryKey: ["admin", "subscription-analytics"],
    queryFn: async () => {
      const res = await api.get<{ data: SubscriptionAnalytics }>("/admin/subscription-analytics");
      return res.data.data;
    },
    enabled: role === "ADMIN",
  });

  const { data: topRated } = useQuery({
    queryKey: ["admin", "top-rated"],
    queryFn: async () => {
      const res = await api.get<{ data: TopMedia[] }>("/admin/top-rated");
      return res.data.data.slice(0, 5);
    },
    enabled: role === "ADMIN",
  });

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to access the admin dashboard"
        description="Platform-wide analytics and moderation controls are only available to authorized administrator accounts."
      />
    );
  }

  if (role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Admin access required"
        description="This dashboard is reserved for administrator accounts."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Users", value: stats?.totalUsers ?? 0 },
          { label: "Titles", value: stats?.totalMedia ?? 0 },
          { label: "Published Reviews", value: stats?.publishedReviews ?? 0 },
          { label: "Active Subscriptions", value: stats?.activeSubscriptions ?? 0 },
        ].map((item) => (
          <Card key={item.label} className="surface-card">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="mt-2 text-3xl font-bold">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <BarChartCard
          title="Content Mix"
          data={[
            { label: "Movies", value: stats?.totalMovies ?? 0 },
            { label: "Series", value: stats?.totalSeries ?? 0 },
            { label: "Comments", value: stats?.totalComments ?? 0 },
          ]}
        />
        <DonutChartCard
          title="Subscription Overview"
          data={[
            { label: "Monthly", value: subAnalytics?.monthly ?? 0 },
            { label: "Yearly", value: subAnalytics?.yearly ?? 0 },
            { label: "Cancelled", value: subAnalytics?.cancelled ?? 0 },
            { label: "Expired", value: subAnalytics?.expired ?? 0 },
          ]}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <TrendLineCard
          title="Platform Growth Snapshot"
          data={[
            { label: "Users", value: stats?.totalUsers ?? 0 },
            { label: "Media", value: stats?.totalMedia ?? 0 },
            { label: "Reviews", value: stats?.totalReviews ?? 0 },
            { label: "Subscribers", value: stats?.activeSubscriptions ?? 0 },
          ]}
        />

        <Card className="surface-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="section-kicker">Top Rated</p>
                <h2 className="mt-2 text-2xl font-bold">Best-performing titles</h2>
              </div>
              <Link href="/admin/media" className={buttonVariants({ variant: "outline", className: "rounded-full" })}>
                Manage media
              </Link>
            </div>
            <div className="mt-6 space-y-3">
              {topRated?.map((item) => (
                <div key={item.id} className="rounded-2xl bg-muted/70 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item._count.reviews} reviews</p>
                    </div>
                    <p className="text-lg font-bold">{item.avgRating || "N/A"}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
