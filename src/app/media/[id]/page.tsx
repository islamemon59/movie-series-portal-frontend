"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark, BookmarkCheck, ExternalLink, Play } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { MediaCard } from "@/components/media/media-card";
import { ReviewForm } from "@/components/review/review-form";
import { ReviewSection } from "@/components/review/review-section";
import type { ApiResponse, Media, MediaDetail, RecommendedMedia } from "@/types";

function toYoutubeEmbed(url?: string | null) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const id =
      parsed.searchParams.get("v") ||
      parsed.pathname.split("/").filter(Boolean).at(-1);
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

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
      const res = await api.get<{ inWatchlist: boolean }>(`/watchlist/check/${id}`);
      return res.data.inWatchlist;
    },
    enabled: !!session?.user,
  });

  const { data: related } = useQuery({
    queryKey: ["related-media", id, media?.genres?.[0]],
    queryFn: async () => {
      const res = await api.get<{ data: Media[] }>("/media", {
        params: { genre: media?.genres?.[0], limit: 8, sort: "rating" },
      });
      return res.data.data.filter((item) => item.id !== id).slice(0, 4);
    },
    enabled: Boolean(media?.genres?.[0]),
  });

  const { data: recommendations } = useQuery({
    queryKey: ["recommendations", id],
    queryFn: async () => {
      const res = await api.get<{ data: RecommendedMedia[] }>("/media/recommendations");
      return res.data.data.filter((item) => item.id !== id).slice(0, 4);
    },
  });

  const toggleWatchlist = useMutation({
    mutationFn: () => api.post(`/watchlist/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist", "check", id] });
      toast.success(watchlistStatus ? "Removed from watchlist" : "Added to watchlist");
    },
  });

  const trailerEmbed = toYoutubeEmbed(media?.trailerUrl);

  if (isLoading) {
    return (
      <div className="section-block space-y-6">
        <Skeleton className="h-100 w-full rounded-[2rem]" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-[2rem]" />
          <Skeleton className="h-80 w-full rounded-[2rem]" />
        </div>
      </div>
    );
  }

  if (!media) {
    return (
      <div className="section-block">
        <div className="surface-card py-16 text-center text-muted-foreground">
          This title could not be found.
        </div>
      </div>
    );
  }

  return (
    <div className="section-block space-y-8">
      <section className="surface-card overflow-hidden p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="grid gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
              <Image src={media.posterUrl || "/placeholder.svg"} alt={media.title} fill className="object-cover" priority />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] bg-muted/70 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Pricing</p>
                <p className="mt-2 text-lg font-semibold">{media.pricing}</p>
              </div>
              <div className="rounded-[1.5rem] bg-muted/70 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Reviews</p>
                <p className="mt-2 text-lg font-semibold">{media._count.reviews}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{media.type}</Badge>
                <Badge variant={media.pricing === "PREMIUM" ? "default" : "secondary"}>
                  {media.pricing}
                </Badge>
                {media.featured ? <Badge variant="outline">Featured</Badge> : null}
              </div>
              <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{media.title}</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                {media.releaseYear} • Directed by {media.director}
              </p>
            </div>

            <p className="max-w-3xl text-base leading-8 text-muted-foreground">{media.synopsis}</p>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] bg-muted/70 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Overview</p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>Average rating: {media.avgRating || "N/A"} / 10</li>
                  <li>Genres: {media.genres.join(", ")}</li>
                  <li>Cast: {media.cast.join(", ")}</li>
                </ul>
              </div>
              <div className="rounded-[1.5rem] bg-muted/70 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Specifications</p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>Platforms: {media.streamingPlatforms.join(", ")}</li>
                  <li>Watchlist saves: {media._count.watchlistItems}</li>
                  <li>Review count: {media._count.reviews}</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {session?.user ? (
                <Button
                  variant={watchlistStatus ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => toggleWatchlist.mutate()}
                  disabled={toggleWatchlist.isPending}
                >
                  {watchlistStatus ? <BookmarkCheck className="mr-2 h-4 w-4" /> : <Bookmark className="mr-2 h-4 w-4" />}
                  {watchlistStatus ? "Saved to Watchlist" : "Add to Watchlist"}
                </Button>
              ) : null}
              {media.trailerUrl ? (
                <a
                  href={media.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "outline", className: "rounded-full" })}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Watch Trailer
                  <ExternalLink className="ml-2 h-3 w-3" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="surface-card p-6">
          <p className="section-kicker">Description</p>
          <h2 className="mt-3 text-2xl font-bold">Story Overview</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">{media.synopsis}</p>
        </article>

        <article className="surface-card overflow-hidden p-6">
          <p className="section-kicker">Media</p>
          <h2 className="mt-3 text-2xl font-bold">Trailer and Visuals</h2>
          <div className="mt-4 overflow-hidden rounded-[1.5rem] bg-muted">
            {trailerEmbed ? (
              <iframe
                title={`${media.title} trailer`}
                src={trailerEmbed}
                className="aspect-video w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="flex aspect-video items-center justify-center text-sm text-muted-foreground">
                Trailer preview unavailable for this title.
              </div>
            )}
          </div>
        </article>
      </section>

      {session?.user ? <ReviewForm mediaId={media.id} mediaTitle={media.title} /> : null}

      <Separator />

      <ReviewSection mediaId={media.id} />

      {related?.length ? (
        <section className="space-y-6">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Related</p>
              <h2 className="mt-3 text-3xl font-bold">More titles in a similar lane.</h2>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((item) => (
              <MediaCard key={item.id} media={item} />
            ))}
          </div>
        </section>
      ) : null}

      {recommendations?.length ? (
        <section className="space-y-6">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Recommended</p>
              <h2 className="mt-3 text-3xl font-bold">AI-generated next picks for this viewing pattern.</h2>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {recommendations.map((item) => (
              <div key={item.id} className="space-y-3">
                <MediaCard media={item} />
                <p className="px-2 text-sm text-muted-foreground">{item.recommendationReason}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
