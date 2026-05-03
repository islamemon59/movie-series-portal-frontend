"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import { Button } from "@/components/ui/button";
import { SignInRequiredState } from "@/components/ui/access-state";
import { useState } from "react";

interface WatchlistItem {
  id: string;
  createdAt: string;
  media: {
    id: string;
    title: string;
    synopsis: string;
    type: "MOVIE" | "SERIES";
    genres: string[];
    releaseYear: number;
    director: string;
    cast: string[];
    streamingPlatforms: string[];
    posterUrl: string | null;
    trailerUrl: string | null;
    pricing: "FREE" | "PREMIUM";
    featured: boolean;
    createdAt: string;
    updatedAt: string;
    avgRating: number;
    _count: { reviews: number; watchlistItems: number };
  };
}

export default function WatchlistPage() {
  const { data: session } = useSession();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["watchlist", page],
    queryFn: async () => {
      const res = await api.get<{
        data: WatchlistItem[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>("/watchlist", { params: { page, limit: 12 } });
      return res.data;
    },
    enabled: !!session?.user,
  });

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to access your watchlist"
        description="Save titles for later and keep your personal queue synced across devices."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card p-6">
        <p className="section-kicker">Watchlist</p>
        <h1 className="mt-3 text-3xl font-bold">Saved titles for later.</h1>
      </div>

      {isLoading ? (
        <MediaGridSkeleton />
      ) : data?.data?.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {data.data.map((item) => (
              <MediaCard key={item.id} media={item.media} />
            ))}
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                className="rounded-full"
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
                className="rounded-full"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="surface-card py-16 text-center text-muted-foreground">
          Your watchlist is empty. Start browsing and add titles.
        </div>
      )}
    </div>
  );
}
