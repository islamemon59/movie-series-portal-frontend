"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ReviewCard } from "./review-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { ReviewWithUser, PaginatedResponse } from "@/types";

interface ReviewSectionProps {
  mediaId: string;
}

export function ReviewSection({ mediaId }: ReviewSectionProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", "media", mediaId, page],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<ReviewWithUser>>(
        `/reviews/media/${mediaId}`,
        {
          params: { page, limit: 10 },
        },
      );
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Reviews</h2>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">
        Reviews {data?.pagination?.total ? `(${data.pagination.total})` : ""}
      </h2>

      {data?.data?.length ? (
        <>
          {data.data.map((review) => (
            <ReviewCard key={review.id} review={review} />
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
        </>
      ) : (
        <p className="text-muted-foreground text-center py-8">
          No reviews yet. Be the first to review!
        </p>
      )}
    </div>
  );
}
