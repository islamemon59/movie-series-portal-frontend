"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import type { Media } from "@/types";

export function NewlyAddedSection() {
  const { data, isLoading } = useQuery({
    queryKey: ["media", "newly-added"],
    queryFn: async () => {
      const res = await api.get<{ data: Media[] }>("/media/newly-added");
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Latest Arrivals</p>
            <h2 className="mt-3 text-3xl font-bold">Newly Added</h2>
          </div>
        </div>
        <MediaGridSkeleton count={6} />
      </section>
    );
  }

  if (!data?.length) return null;

  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Latest Arrivals</p>
          <h2 className="mt-3 text-3xl font-bold">Newly Added</h2>
        </div>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {data.map((media) => (
          <MediaCard key={media.id} media={media} />
        ))}
      </div>
    </section>
  );
}
