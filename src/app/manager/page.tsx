"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { BarChartCard, DonutChartCard } from "@/components/dashboard/simple-charts";
import { RoleRequiredState } from "@/components/ui/access-state";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats, SubscriptionAnalytics } from "@/types";

export default function ManagerPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role;

  const { data: stats } = useQuery({
    queryKey: ["manager-dashboard"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardStats }>("/manager/dashboard");
      return res.data.data;
    },
    enabled: role === "MANAGER" || role === "ADMIN",
  });

  const { data: analytics } = useQuery({
    queryKey: ["manager-subscriptions"],
    queryFn: async () => {
      const res = await api.get<{ data: SubscriptionAnalytics }>("/manager/subscription-analytics");
      return res.data.data;
    },
    enabled: role === "MANAGER" || role === "ADMIN",
  });

  if (role !== "MANAGER" && role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Manager access required"
        description="This workspace is reserved for manager and admin accounts that monitor content health and operations."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Published Reviews", value: stats?.publishedReviews ?? 0 },
          { label: "Pending Reviews", value: stats?.pendingReviews ?? 0 },
          { label: "Titles in Library", value: stats?.totalMedia ?? 0 },
          { label: "Active Subscribers", value: stats?.activeSubscriptions ?? 0 },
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
          title="Content Review Health"
          data={[
            { label: "Published", value: stats?.publishedReviews ?? 0 },
            { label: "Pending", value: stats?.pendingReviews ?? 0 },
            { label: "Comments", value: stats?.totalComments ?? 0 },
          ]}
        />
        <DonutChartCard
          title="Subscription Mix"
          data={[
            { label: "Monthly", value: analytics?.monthly ?? 0 },
            { label: "Yearly", value: analytics?.yearly ?? 0 },
            { label: "Cancelled", value: analytics?.cancelled ?? 0 },
            { label: "Expired", value: analytics?.expired ?? 0 },
          ]}
        />
      </div>
    </div>
  );
}
