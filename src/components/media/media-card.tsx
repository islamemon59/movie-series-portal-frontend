"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Star, Ticket } from "lucide-react";
import type { Media } from "@/types";

interface MediaCardProps {
  media: Media;
}

export function MediaCard({ media }: MediaCardProps) {
  return (
    <Card className="group surface-card flex h-full flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl">
      <Link href={`/media/${media.id}`} className="flex h-full flex-col">
        <div className="relative aspect-2/3 overflow-hidden">
          <Image
            src={media.posterUrl || "/placeholder.svg"}
            alt={media.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          <div className="absolute top-2 left-2 flex gap-1">
            <Badge
              variant={media.pricing === "PREMIUM" ? "default" : "secondary"}
              className="text-xs"
            >
              {media.pricing}
            </Badge>
          </div>
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="text-xs">
              {media.type}
            </Badge>
          </div>
        </div>
        <CardContent className="flex flex-1 flex-col p-4">
          <h3 className="text-lg font-semibold line-clamp-1">{media.title}</h3>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {media.synopsis}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-primary" />
              {media.releaseYear}
            </span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
              {media.avgRating || "N/A"} / 10
            </span>
            <span className="inline-flex items-center gap-1">
              <Ticket className="h-3.5 w-3.5 text-primary" />
              {media.pricing}
            </span>
            <span>{media._count.reviews} reviews</span>
          </div>

          <div className="mt-4 flex gap-1 flex-wrap">
            {media.genres.slice(0, 2).map((genre) => (
              <Badge key={genre} variant="outline" className="rounded-full px-2 py-1 text-[10px]">
                {genre}
              </Badge>
            ))}
          </div>

          <div className="mt-5 rounded-full border border-border/70 px-4 py-2 text-center text-sm font-medium transition-colors group-hover:border-primary group-hover:text-primary">
              View Details
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
