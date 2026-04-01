"use client";

import { useSession } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Bookmark, Crown } from "lucide-react";
import Link from "next/link";
import type { Subscription, ReviewWithMedia, PaginatedResponse } from "@/types";

export default function DashboardPage() {
  const { data: session } = useSession();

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

  const { data: reviews } = useQuery({
    queryKey: ["user-reviews"],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<ReviewWithMedia>>(
        "/reviews/user/me",
        { params: { limit: 5 } },
      );
      return res.data;
    },
    enabled: !!session?.user,
  });

  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">
          Please sign in to view your dashboard
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Profile */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={session.user.image || ""} />
              <AvatarFallback className="text-xl">
                {session.user.name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">{session.user.name}</h2>
              <p className="text-muted-foreground">{session.user.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary">
                  {(session.user as Record<string, unknown>).role as string}
                </Badge>
                {subscription && (
                  <Badge>
                    <Crown className="h-3 w-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Quick stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Star className="h-5 w-5" />
              My Reviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {reviews?.pagination?.total ?? 0}
            </p>
            <Link
              href="/dashboard/reviews"
              className="text-sm text-primary hover:underline mt-2 inline-block"
            >
              View all reviews →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bookmark className="h-5 w-5" />
              Watchlist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/dashboard/watchlist"
              className="text-sm text-primary hover:underline"
            >
              View watchlist →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent reviews */}
      {reviews?.data?.length ? (
        <Card>
          <CardHeader>
            <CardTitle>Recent Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviews.data.map((review) => (
              <div
                key={review.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <Link
                    href={`/media/${review.mediaId}`}
                    className="font-medium hover:underline"
                  >
                    {review.media.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={
                        review.status === "PUBLISHED"
                          ? "default"
                          : review.status === "PENDING"
                            ? "secondary"
                            : "destructive"
                      }
                      className="text-xs"
                    >
                      {review.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      {review.rating}/10
                    </span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
