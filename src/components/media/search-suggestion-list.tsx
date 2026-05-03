"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { SearchSuggestion } from "@/types";

interface SearchSuggestionListProps {
  query: string;
  onSelect?: () => void;
  className?: string;
}

export function SearchSuggestionList({
  query,
  onSelect,
  className,
}: SearchSuggestionListProps) {
  const deferredQuery = useDeferredValue(query.trim());

  const { data } = useQuery({
    queryKey: ["media-suggestions", deferredQuery],
    queryFn: async () => {
      const res = await api.get<{ data: SearchSuggestion[] }>("/media/suggestions", {
        params: { q: deferredQuery, limit: 6 },
      });
      return res.data.data;
    },
    enabled: deferredQuery.length >= 2,
  });

  if (deferredQuery.length < 2 || !data?.length) {
    return null;
  }

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl">
        {data.map((item) => (
          <Link
            key={item.id}
            href={`/media/${item.id}`}
            className="flex items-center gap-3 border-b border-border/70 px-4 py-3 transition-colors last:border-b-0 hover:bg-muted/60"
            onClick={onSelect}
          >
            <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-xl bg-muted">
              {item.posterUrl ? (
                <Image src={item.posterUrl} alt={item.title} fill className="object-cover" sizes="40px" />
              ) : null}
            </div>
            <div>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
