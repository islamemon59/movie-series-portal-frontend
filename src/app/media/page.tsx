"use client";

import { Suspense, useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import { SearchSuggestionList } from "@/components/media/search-suggestion-list";
import type { Media, PaginatedResponse } from "@/types";

function MediaPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");

  const page = parseInt(searchParams.get("page") || "1");
  const genre = searchParams.get("genre") || "";
  const type = searchParams.get("type") || "";
  const sort = searchParams.get("sort") || "latest";
  const platform = searchParams.get("platform") || "";
  const pricing = searchParams.get("pricing") || "";
  const yearFrom = searchParams.get("yearFrom") || "";
  const ratingMin = searchParams.get("ratingMin") || "";

  const { data: genres } = useQuery({
    queryKey: ["genres"],
    queryFn: async () => {
      const res = await api.get<{ data: string[] }>("/media/genres");
      return res.data.data;
    },
  });

  const { data: platforms } = useQuery({
    queryKey: ["platforms"],
    queryFn: async () => {
      const res = await api.get<{ data: string[] }>("/media/platforms");
      return res.data.data;
    },
  });

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (type) params.set("type", type);
    if (sort !== "latest") params.set("sort", sort);
    if (platform) params.set("platform", platform);
    if (pricing) params.set("pricing", pricing);
    if (yearFrom) params.set("yearFrom", yearFrom);
    if (ratingMin) params.set("ratingMin", ratingMin);
    params.set("page", page.toString());
    params.set("limit", "12");
    return params;
  }, [genre, page, platform, pricing, ratingMin, search, sort, type, yearFrom]);

  const { data, isLoading } = useQuery({
    queryKey: ["media", search, genre, type, sort, platform, pricing, yearFrom, ratingMin, page],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Media>>("/media", {
        params: Object.fromEntries(buildParams()),
      });
      return res.data;
    },
  });

  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/media?${params.toString()}`);
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    updateParams("search", search.trim());
  };

  const clearFilters = () => {
    setSearch("");
    router.push("/media");
  };

  const hasFilters =
    search || genre || type || platform || pricing || sort !== "latest" || yearFrom || ratingMin;

  return (
    <div className="section-block space-y-8">
      <section className="surface-card p-6 sm:p-8">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Explore</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">Browse movies and series with smarter filters.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Search with suggestions, narrow by pricing and platform, and sort by what matters most to you.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-5">
          <form onSubmit={handleSearch} className="relative">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="Search by title, director, cast, or genre"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-12 rounded-full sm:max-w-xl"
              />
              <Button type="submit" className="rounded-full px-6">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
            <SearchSuggestionList
              query={search}
              onSelect={() => setSearch("")}
              className="absolute left-0 right-0 top-[calc(100%+0.75rem)] z-20 max-w-xl"
            />
          </form>

          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" />
            Filters and sorting
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <Select
              value={type || "all"}
              onValueChange={(value) =>
                updateParams("type", value && value !== "all" ? value : "")
              }
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="MOVIE">Movies</SelectItem>
                <SelectItem value="SERIES">Series</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={genre || "all"}
              onValueChange={(value) =>
                updateParams("genre", value && value !== "all" ? value : "")
              }
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All genres</SelectItem>
                {genres?.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={platform || "all"}
              onValueChange={(value) =>
                updateParams("platform", value && value !== "all" ? value : "")
              }
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All platforms</SelectItem>
                {platforms?.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={pricing || "all"}
              onValueChange={(value) =>
                updateParams("pricing", value && value !== "all" ? value : "")
              }
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Pricing" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All pricing</SelectItem>
                <SelectItem value="FREE">Free</SelectItem>
                <SelectItem value="PREMIUM">Premium</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={ratingMin || "all"}
              onValueChange={(value) =>
                updateParams("ratingMin", value && value !== "all" ? value : "")
              }
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Minimum rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All ratings</SelectItem>
                <SelectItem value="6">6+</SelectItem>
                <SelectItem value="7">7+</SelectItem>
                <SelectItem value="8">8+</SelectItem>
                <SelectItem value="9">9+</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={sort}
              onValueChange={(value) => updateParams("sort", value || "latest")}
            >
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
                <SelectItem value="rating">Highest rated</SelectItem>
                <SelectItem value="most-reviewed">Most reviewed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              type="number"
              placeholder="From year"
              value={yearFrom}
              onChange={(event) => updateParams("yearFrom", event.target.value)}
              className="h-12 rounded-full sm:max-w-[180px]"
            />
            {hasFilters ? (
              <Button variant="ghost" className="rounded-full" onClick={clearFilters}>
                <X className="mr-2 h-4 w-4" />
                Clear filters
              </Button>
            ) : null}
          </div>

          {hasFilters ? (
            <div className="flex flex-wrap gap-2">
              {search ? <Badge variant="secondary">Search: {search}</Badge> : null}
              {genre ? <Badge variant="secondary">Genre: {genre}</Badge> : null}
              {type ? <Badge variant="secondary">Type: {type}</Badge> : null}
              {platform ? <Badge variant="secondary">Platform: {platform}</Badge> : null}
              {pricing ? <Badge variant="secondary">Pricing: {pricing}</Badge> : null}
              {ratingMin ? <Badge variant="secondary">Rating: {ratingMin}+</Badge> : null}
              {yearFrom ? <Badge variant="secondary">From: {yearFrom}</Badge> : null}
            </div>
          ) : null}
        </div>
      </section>

      {isLoading ? (
        <MediaGridSkeleton />
      ) : data?.data?.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {data.data.map((media) => (
              <MediaCard key={media.id} media={media} />
            ))}
          </div>

          {data.pagination.totalPages > 1 ? (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                className="rounded-full"
                disabled={page <= 1}
                onClick={() => updateParams("page", String(page - 1))}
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
                onClick={() => updateParams("page", String(page + 1))}
              >
                Next
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="surface-card py-16 text-center">
          <p className="text-lg text-muted-foreground">No titles matched the current filters.</p>
          <Button variant="outline" className="mt-4 rounded-full" onClick={clearFilters}>
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}

export default function MediaPage() {
  return (
    <Suspense
      fallback={
        <div className="section-block">
          <MediaGridSkeleton />
        </div>
      }
    >
      <MediaPageContent />
    </Suspense>
  );
}
