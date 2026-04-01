"use client";

import { useSession } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Film,
  Users,
  Star,
  MessageSquare,
  Clock,
  CheckCircle,
  Crown,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import type { DashboardStats, SubscriptionAnalytics } from "@/types";

export default function AdminPage() {
  const { data: session } = useSession();

  const { data: stats } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardStats }>("/admin/dashboard");
      return res.data.data;
    },
    enabled: (session?.user as Record<string, unknown>)?.role === "ADMIN",
  });

  const { data: subAnalytics } = useQuery({
    queryKey: ["admin", "subscription-analytics"],
    queryFn: async () => {
      const res = await api.get<{ data: SubscriptionAnalytics }>(
        "/admin/subscription-analytics",
      );
      return res.data.data;
    },
    enabled: (session?.user as Record<string, unknown>)?.role === "ADMIN",
  });

  if ((session?.user as Record<string, unknown>)?.role !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Admin access required</p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "text-blue-500",
    },
    {
      label: "Total Media",
      value: stats?.totalMedia ?? 0,
      icon: Film,
      color: "text-green-500",
    },
    {
      label: "Movies",
      value: stats?.totalMovies ?? 0,
      icon: Film,
      color: "text-purple-500",
    },
    {
      label: "Series",
      value: stats?.totalSeries ?? 0,
      icon: Film,
      color: "text-indigo-500",
    },
    {
      label: "Published Reviews",
      value: stats?.publishedReviews ?? 0,
      icon: CheckCircle,
      color: "text-emerald-500",
    },
    {
      label: "Pending Reviews",
      value: stats?.pendingReviews ?? 0,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      label: "Comments",
      value: stats?.totalComments ?? 0,
      icon: MessageSquare,
      color: "text-pink-500",
    },
    {
      label: "Active Subscriptions",
      value: stats?.activeSubscriptions ?? 0,
      icon: Crown,
      color: "text-orange-500",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                </div>
                <card.icon className={`h-8 w-8 ${card.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscription Analytics */}
      {subAnalytics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Subscription Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{subAnalytics.active}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{subAnalytics.monthly}</p>
                <p className="text-sm text-muted-foreground">Monthly</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{subAnalytics.yearly}</p>
                <p className="text-sm text-muted-foreground">Yearly</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{subAnalytics.cancelled}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{subAnalytics.expired}</p>
                <p className="text-sm text-muted-foreground">Expired</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick links */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/admin/media">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardContent className="pt-6 text-center">
              <Film className="h-8 w-8 mx-auto mb-2" />
              <p className="font-semibold">Manage Media</p>
              <p className="text-sm text-muted-foreground">
                Add, edit, or remove titles
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/reviews">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardContent className="pt-6 text-center">
              <Star className="h-8 w-8 mx-auto mb-2" />
              <p className="font-semibold">Manage Reviews</p>
              <p className="text-sm text-muted-foreground">
                Approve or unpublish reviews
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardContent className="pt-6 text-center">
              <Users className="h-8 w-8 mx-auto mb-2" />
              <p className="font-semibold">Manage Users</p>
              <p className="text-sm text-muted-foreground">
                View and manage user accounts
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
