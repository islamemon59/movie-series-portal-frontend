"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ReviewSection } from "@/components/review/review-section";
import { ReviewForm } from "@/components/review/review-form";
import {
  Star,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import type { MediaDetail, ApiResponse } from "@/types";

export default function MediaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const { data: media, isLoading } = useQuery({
    queryKey: ["media", id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<MediaDetail>>(`/media/${id}`);
      return res.data.data;
    },
  });

  const { data: watchlistStatus } = useQuery({
    queryKey: ["watchlist", "check", id],
    queryFn: async () => {
      const res = await api.get<{ inWatchlist: boolean }>(
        `/watchlist/check/${id}`,
      );
      return res.data.inWatchlist;
    },
    enabled: !!session?.user,
  });

  const toggleWatchlist = useMutation({
    mutationFn: () => api.post(`/watchlist/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist", "check", id] });
      toast.success(
        watchlistStatus ? "Removed from watchlist" : "Added to watchlist",
      );
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          <Skeleton className="aspect-2/3 w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!media) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground text-lg">Media not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Media Info */}
      <div className="grid md:grid-cols-[300px_1fr] gap-8">
        <div className="relative aspect-2/3 overflow-hidden rounded-lg">
          <Image
            src={media.posterUrl || "/placeholder.svg"}
            alt={media.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-bold">{media.title}</h1>
              <Badge>{media.type}</Badge>
              <Badge
                variant={media.pricing === "PREMIUM" ? "default" : "secondary"}
              >
                {media.pricing}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              {media.releaseYear} • Directed by {media.director}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
              <span className="text-xl font-bold">
                {media.avgRating || "N/A"}
              </span>
              <span className="text-muted-foreground text-sm">/ 10</span>
            </div>
            <span className="text-muted-foreground text-sm">
              ({media._count.reviews} reviews)
            </span>
          </div>

          <p className="text-muted-foreground leading-relaxed">
            {media.synopsis}
          </p>

          <div className="space-y-2">
            <div>
              <span className="font-medium">Genres: </span>
              <span className="text-muted-foreground">
                {media.genres.join(", ")}
              </span>
            </div>
            <div>
              <span className="font-medium">Cast: </span>
              <span className="text-muted-foreground">
                {media.cast.join(", ")}
              </span>
            </div>
            <div>
              <span className="font-medium">Streaming: </span>
              <span className="text-muted-foreground">
                {media.streamingPlatforms.join(", ")}
              </span>
            </div>
          </div>

          <div className="flex gap-3 flex-wrap">
            {session?.user && (
              <Button
                variant={watchlistStatus ? "default" : "outline"}
                onClick={() => toggleWatchlist.mutate()}
                disabled={toggleWatchlist.isPending}
              >
                {watchlistStatus ? (
                  <BookmarkCheck className="h-4 w-4 mr-2" />
                ) : (
                  <Bookmark className="h-4 w-4 mr-2" />
                )}
                {watchlistStatus ? "In Watchlist" : "Add to Watchlist"}
              </Button>
            )}
            {media.trailerUrl && (
              <a
                href={media.trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline" })}
              >
                <Play className="h-4 w-4 mr-2" />
                Watch Trailer
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* Review Form */}
      {session?.user && (
        <ReviewForm mediaId={media.id} mediaTitle={media.title} />
      )}

      {/* Reviews */}
      <ReviewSection mediaId={media.id} />
    </div>
  );
}
