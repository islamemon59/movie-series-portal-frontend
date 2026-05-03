"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PlayCircle, Search, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchSuggestionList } from "@/components/media/search-suggestion-list";
import type { Media } from "@/types";

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: featured } = useQuery({
    queryKey: ["home-hero-featured"],
    queryFn: async () => {
      const res = await api.get<{ data: Media[] }>("/media/featured");
      return res.data.data.slice(0, 4);
    },
  });

  useEffect(() => {
    if (!featured?.length) return;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % featured.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [featured]);

  const activeMedia = useMemo(
    () => featured?.[activeIndex],
    [activeIndex, featured],
  );

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!search.trim()) return;

    startTransition(() => {
      router.push(`/media?search=${encodeURIComponent(search.trim())}`);
    });
  };

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(224,119,47,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(69,154,128,0.18),transparent_30%)]" />
      <div className="shell-container relative flex min-h-[65vh] items-center py-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              AI-assisted search, recommendations, and smarter browsing
            </div>
            <h1 className="mt-6 max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              Find the next movie worth your time in one search.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              Browse premium and free titles, compare ratings, save watchlists,
              and get recommendation cues shaped by the stories you already love.
            </p>

            <form onSubmit={handleSearch} className="relative mt-8 max-w-2xl">
              <div className="flex flex-col gap-3 rounded-[2rem] border border-border/80 bg-card/90 p-3 shadow-2xl sm:flex-row">
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by title, genre, cast, or director"
                  className="h-12 rounded-full border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                />
                <Button type="submit" size="lg" className="rounded-full px-6">
                  <Search className="mr-2 h-4 w-4" />
                  Explore
                </Button>
              </div>
              <SearchSuggestionList
                query={search}
                onSelect={() => setSearch("")}
                className="absolute left-0 right-0 top-[calc(100%+0.75rem)] z-20"
              />
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/media" className={buttonVariants({ className: "rounded-full px-6" })}>
                Browse library
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className={buttonVariants({
                  variant: "outline",
                  className: "rounded-full px-6",
                })}
              >
                Upgrade membership
              </Link>
            </div>
          </div>

          <div className="surface-card relative overflow-hidden p-6 sm:p-8">
            {activeMedia ? (
              <>
                <p className="section-kicker">Now Spotlighting</p>
                <h2 className="mt-3 text-3xl font-bold">{activeMedia.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {activeMedia.type} • {activeMedia.releaseYear} • {activeMedia.director}
                </p>
                <p className="mt-5 text-sm leading-7 text-muted-foreground">
                  {activeMedia.synopsis}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {activeMedia.genres.slice(0, 3).map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                <div className="mt-8 flex items-center gap-3">
                  <Link
                    href={`/media/${activeMedia.id}`}
                    className={buttonVariants({ className: "rounded-full px-6" })}
                  >
                    View details
                  </Link>
                  {activeMedia.trailerUrl ? (
                    <a
                      href={activeMedia.trailerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        className: "rounded-full px-6",
                      })}
                    >
                      <PlayCircle className="mr-2 h-4 w-4" />
                      Watch trailer
                    </a>
                  ) : null}
                </div>

                <div className="mt-8 flex gap-2">
                  {featured?.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Show ${item.title}`}
                      className={`h-2 rounded-full transition-all ${
                        index === activeIndex ? "w-10 bg-primary" : "w-4 bg-muted"
                      }`}
                      onClick={() => setActiveIndex(index)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full min-h-70 animate-pulse rounded-[2rem] bg-muted/50" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
