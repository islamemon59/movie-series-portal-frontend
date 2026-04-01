"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/media?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-primary/5 to-background py-20 md:py-32">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Discover, Rate & <span className="text-primary">Stream</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Explore thousands of movies and TV series. Rate, review, and share
          your favorites with the community.
        </p>
        <form
          onSubmit={handleSearch}
          className="mt-8 flex max-w-md mx-auto gap-2"
        >
          <Input
            placeholder="Search movies, series, directors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11"
          />
          <Button type="submit" size="lg">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </form>
      </div>
    </section>
  );
}
