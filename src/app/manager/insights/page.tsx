"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { TrendLineCard } from "@/components/dashboard/simple-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleRequiredState, SignInRequiredState } from "@/components/ui/access-state";
import type { DashboardStats } from "@/types";

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  _count: { reviews: number };
}

export default function ManagerInsightsPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role as string | undefined;
  const { data: stats } = useQuery({
    queryKey: ["manager-insight-stats"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardStats }>("/manager/dashboard");
      return res.data.data;
    },
    enabled: role === "MANAGER" || role === "ADMIN",
  });

  const { data: recentUsers } = useQuery({
    queryKey: ["manager-recent-users"],
    queryFn: async () => {
      const res = await api.get<{ data: RecentUser[] }>("/manager/recent-users");
      return res.data.data;
    },
    enabled: role === "MANAGER" || role === "ADMIN",
  });

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to view manager insights"
        description="Operational charts and recent-user monitoring require an authorized manager or admin session."
      />
    );
  }

  if (role !== "MANAGER" && role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Manager access required"
        description="This analytics view is reserved for manager and admin accounts."
      />
    );
  }

  return (
    <div className="space-y-6">
      <TrendLineCard
        title="Operational Trend Snapshot"
        data={[
          { label: "Users", value: stats?.totalUsers ?? 0 },
          { label: "Media", value: stats?.totalMedia ?? 0 },
          { label: "Reviews", value: stats?.totalReviews ?? 0 },
          { label: "Comments", value: stats?.totalComments ?? 0 },
        ]}
      />

      <Card className="surface-card">
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentUsers?.map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm">
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
              <div className="text-right">
                <p>{user.role}</p>
                <p className="text-muted-foreground">{user._count.reviews} reviews</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
