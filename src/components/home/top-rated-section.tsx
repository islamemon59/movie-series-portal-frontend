"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import type { Media } from "@/types";

export function TopRatedSection() {
  const { data, isLoading } = useQuery({
    queryKey: ["media", "top-rated"],
    queryFn: async () => {
      const res = await api.get<{ data: Media[] }>("/media/top-rated");
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <section className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6">Top Rated This Week</h2>
        <MediaGridSkeleton count={6} />
      </section>
    );
  }

  if (!data?.length) return null;

  return (
    <section className="container mx-auto px-4">
      <h2 className="text-2xl font-bold mb-6">Top Rated This Week</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {data.map((media) => (
          <MediaCard key={media.id} media={media} />
        ))}
      </div>
    </section>
  );
}
