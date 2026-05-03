"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { BarChartCard, DonutChartCard } from "@/components/dashboard/simple-charts";
import { SignInRequiredState } from "@/components/ui/access-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PaginatedResponse, ReviewWithMedia, Subscription, UserProfile } from "@/types";

export default function DashboardPage() {
  const { data: session } = useSession();

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get<{ data: UserProfile }>("/users/me");
      return res.data.data;
    },
    enabled: !!session?.user,
  });

  const { data: subscription } = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await api.get<{ data: Subscription | null }>("/payments/subscription");
      return res.data.data;
    },
    enabled: !!session?.user,
  });

  const { data: reviews } = useQuery({
    queryKey: ["dashboard-reviews"],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<ReviewWithMedia>>("/reviews/user/me", {
        params: { limit: 5, page: 1 },
      });
      return res.data;
    },
    enabled: !!session?.user,
  });

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to open your dashboard"
        description="Your dashboard tracks reviews, watchlist activity, and subscription status once you are signed in."
      />
    );
  }

  const statusBreakdown = [
    { label: "Published", value: reviews?.data.filter((item) => item.status === "PUBLISHED").length ?? 0 },
    { label: "Pending", value: reviews?.data.filter((item) => item.status === "PENDING").length ?? 0 },
    { label: "Unpublished", value: reviews?.data.filter((item) => item.status === "UNPUBLISHED").length ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Reviews", value: profile?._count.reviews ?? 0 },
          { label: "Comments", value: profile?._count.comments ?? 0 },
          { label: "Watchlist", value: profile?._count.watchlist ?? 0 },
          { label: "Subscription", value: subscription?.plan || "Free" },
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
          title="Review Status Breakdown"
          data={statusBreakdown}
        />
        <DonutChartCard
          title="Activity Snapshot"
          data={[
            { label: "Reviews", value: profile?._count.reviews ?? 0 },
            { label: "Comments", value: profile?._count.comments ?? 0 },
            { label: "Watchlist", value: profile?._count.watchlist ?? 0 },
          ]}
        />
      </div>

      <Card className="surface-card">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent Review Activity</CardTitle>
            <p className="text-sm text-muted-foreground">Latest submissions from your account.</p>
          </div>
          <Link href="/dashboard/reviews" className="text-sm font-semibold text-primary">
            View all reviews
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews?.data.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium">{review.media.title}</TableCell>
                  <TableCell>
                    <Badge variant={review.status === "PUBLISHED" ? "default" : "secondary"}>
                      {review.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{review.rating}/10</TableCell>
                  <TableCell>{new Date(review.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
