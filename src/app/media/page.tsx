"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, X } from "lucide-react";
import { useState, useCallback, Suspense } from "react";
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
    params.set("page", page.toString());
    params.set("limit", "12");
    return params;
  }, [search, genre, type, sort, platform, pricing, page]);

  const { data, isLoading } = useQuery({
    queryKey: ["media", search, genre, type, sort, platform, pricing, page],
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams("search", search);
  };

  const clearFilters = () => {
    setSearch("");
    router.push("/media");
  };

  const hasFilters =
    search || genre || type || platform || pricing || sort !== "latest";

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Browse Movies & Series</h1>

      {/* Search & Filters */}
      <div className="space-y-4 mb-8">
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder="Search by title, director, cast..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
          <Button type="submit">
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <div className="flex flex-wrap gap-3">
          <Select
            value={type || ""}
            onValueChange={(val) =>
              updateParams("type", (val === "all" ? "" : val) ?? "")
            }
          >
            <SelectTrigger className="w-35">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="MOVIE">Movies</SelectItem>
              <SelectItem value="SERIES">Series</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={genre || ""}
            onValueChange={(val) =>
              updateParams("genre", (val === "all" ? "" : val) ?? "")
            }
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Genre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genres</SelectItem>
              {genres?.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={platform || ""}
            onValueChange={(val) =>
              updateParams("platform", (val === "all" ? "" : val) ?? "")
            }
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Platform" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {platforms?.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={pricing || ""}
            onValueChange={(val) =>
              updateParams("pricing", (val === "all" ? "" : val) ?? "")
            }
          >
            <SelectTrigger className="w-35">
              <SelectValue placeholder="Pricing" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="FREE">Free</SelectItem>
              <SelectItem value="PREMIUM">Premium</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sort || "latest"}
            onValueChange={(val) => updateParams("sort", val ?? "latest")}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Latest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="title">Title A-Z</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="most-reviewed">Most Reviewed</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {hasFilters && (
          <div className="flex flex-wrap gap-2">
            {search && <Badge variant="secondary">Search: {search}</Badge>}
            {genre && <Badge variant="secondary">Genre: {genre}</Badge>}
            {type && <Badge variant="secondary">Type: {type}</Badge>}
            {platform && (
              <Badge variant="secondary">Platform: {platform}</Badge>
            )}
            {pricing && <Badge variant="secondary">Pricing: {pricing}</Badge>}
          </div>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <MediaGridSkeleton />
      ) : data?.data?.length ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.data.map((media) => (
              <MediaCard key={media.id} media={media} />
            ))}
          </div>

          {/* Pagination */}
          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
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
                disabled={page >= data.pagination.totalPages}
                onClick={() => updateParams("page", String(page + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">No results found</p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            Clear Filters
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
        <div className="container mx-auto px-4 py-8">
          <MediaGridSkeleton />
        </div>
      }
    >
      <MediaPageContent />
    </Suspense>
  );
}
