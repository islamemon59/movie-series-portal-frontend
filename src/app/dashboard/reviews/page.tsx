"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/ui/star-rating";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useState } from "react";
import type { ReviewWithMedia, PaginatedResponse } from "@/types";

export default function UserReviewsPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["user-reviews", page],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<ReviewWithMedia>>(
        "/reviews/user/me",
        { params: { page, limit: 10 } },
      );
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
    onError: (
      error: Error & { response?: { data?: { message?: string } } },
    ) => {
      toast.error(
        error.response?.data?.message || "Cannot delete published reviews",
      );
    },
  });

  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Please sign in</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Reviews</h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : data?.data?.length ? (
        <div className="space-y-4">
          {data.data.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <Link
                      href={`/media/${review.mediaId}`}
                      className="font-semibold hover:underline"
                    >
                      {review.media.title}
                    </Link>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          review.status === "PUBLISHED"
                            ? "default"
                            : review.status === "PENDING"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {review.status}
                      </Badge>
                      <StarRating value={review.rating} readonly size="sm" />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {review.content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {review.status !== "PUBLISHED" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(review.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center py-8 text-muted-foreground">
          You haven&apos;t written any reviews yet.
        </p>
      )}
    </div>
  );
}
