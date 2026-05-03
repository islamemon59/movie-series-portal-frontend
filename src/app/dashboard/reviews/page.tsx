"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { SignInRequiredState } from "@/components/ui/access-state";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { PaginatedResponse, ReviewWithMedia } from "@/types";

export default function UserReviewsPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["user-reviews", page],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<ReviewWithMedia>>("/reviews/user/me", {
        params: { page, limit: 10 },
      });
      return res.data;
    },
    enabled: !!session?.user,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      toast.success("Review deleted");
      queryClient.invalidateQueries({ queryKey: ["user-reviews"] });
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error(error.response?.data?.message || "Cannot delete this review.");
    },
  });

  const filtered = useMemo(
    () =>
      data?.data.filter((review) => {
        const matchesSearch = review.media.title.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === "ALL" || review.status === status;
        return matchesSearch && matchesStatus;
      }) ?? [],
    [data?.data, search, status],
  );

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to review your review history"
        description="Your published, pending, and unpublished reviews live here once you are signed in."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card p-6">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <Input
            placeholder="Search your reviews"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-full"
          />
          <div className="flex gap-2">
            {["ALL", "PUBLISHED", "PENDING", "UNPUBLISHED"].map((item) => (
              <Button
                key={item}
                variant={status === item ? "default" : "outline"}
                className="rounded-full"
                onClick={() => setStatus(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-[2rem]" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => (
            <Card key={review.id} className="surface-card">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <Link href={`/media/${review.mediaId}`} className="text-xl font-semibold hover:text-primary">
                      {review.media.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={review.status === "PUBLISHED" ? "default" : "secondary"}>
                        {review.status}
                      </Badge>
                      <StarRating value={review.rating} readonly size="sm" />
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">{review.content}</p>
                  </div>
                  {review.status !== "PUBLISHED" ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(review.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {data?.pagination.totalPages && data.pagination.totalPages > 1 ? (
        <div className="flex justify-center gap-2">
          <Button variant="outline" className="rounded-full" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {page} of {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            className="rounded-full"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
