"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BarChart3, BadgeCheck, BrainCircuit, Film, ShieldCheck, Sparkles, Tv2 } from "lucide-react";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/media-card";
import { MediaGridSkeleton } from "@/components/media/media-skeleton";
import { buttonVariants } from "@/components/ui/button";
import type { Media, RecommendedMedia } from "@/types";

export function AiRecommendationsSection() {
  const { data, isLoading } = useQuery({
    queryKey: ["home-recommendations"],
    queryFn: async () => {
      const res = await api.get<{ data: RecommendedMedia[] }>("/media/recommendations");
      return res.data.data.slice(0, 4);
    },
  });

  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">AI Picks</p>
          <h2 className="mt-3 text-3xl font-bold">Recommendations that respond to real behavior.</h2>
        </div>
      </div>
      {isLoading ? (
        <MediaGridSkeleton count={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-4">
          {data?.map((media) => (
            <div key={media.id} className="space-y-3">
              <MediaCard media={media} />
              <p className="px-2 text-sm text-muted-foreground">{media.recommendationReason}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function PlatformOverviewSection() {
  const { data: featured } = useQuery({
    queryKey: ["home-platform-overview"],
    queryFn: async () => {
      const res = await api.get<{ data: Media[] }>("/media", {
        params: { limit: 20, sort: "latest" },
      });
      return res.data.data;
    },
  });

  const stats = [
    {
      label: "Curated Titles",
      value: featured?.length ?? 0,
      icon: Film,
      copy: "Freshly organized across free and premium shelves.",
    },
    {
      label: "Series & Movies",
      value: featured?.filter((item) => item.type === "SERIES").length ?? 0,
      icon: Tv2,
      copy: "A balanced catalog for binge nights and single-evening picks.",
    },
    {
      label: "Watchlist Signals",
      value:
        featured?.reduce((sum, item) => sum + item._count.watchlistItems, 0) ?? 0,
      icon: BarChart3,
      copy: "Community demand helps surface what viewers keep saving.",
    },
    {
      label: "Trust Layers",
      value:
        featured?.reduce((sum, item) => sum + item._count.reviews, 0) ?? 0,
      icon: ShieldCheck,
      copy: "Published reviews, spoiler flags, and moderation keep discovery useful.",
    },
  ];

  return (
    <section className="section-block">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article key={stat.label} className="surface-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-5 text-4xl font-bold">{stat.value}</p>
              <h3 className="mt-2 text-lg font-semibold">{stat.label}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{stat.copy}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function DiscoveryWorkflowSection() {
  const steps = [
    {
      title: "Search with context",
      description: "Suggestions start while you type, so titles, genres, and directors appear before you commit to a search.",
      icon: BrainCircuit,
    },
    {
      title: "Compare quickly",
      description: "Cards surface pricing, release year, ratings, and streaming context without forcing extra clicks.",
      icon: BadgeCheck,
    },
    {
      title: "Act with confidence",
      description: "Watchlists, reviews, and dashboard analytics help both viewers and teams decide what matters next.",
      icon: Sparkles,
    },
  ];

  return (
    <section className="section-block">
      <div className="surface-card grid gap-6 p-8 lg:grid-cols-3 lg:p-10">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <article key={step.title}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/40 text-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold">{step.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function GenreAtlasSection() {
  const { data } = useQuery({
    queryKey: ["home-genres"],
    queryFn: async () => {
      const res = await api.get<{ data: string[] }>("/media/genres");
      return res.data.data.slice(0, 12);
    },
  });

  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Genre Atlas</p>
          <h2 className="mt-3 text-3xl font-bold">Jump into the mood you are already in.</h2>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {data?.map((genre) => (
          <Link
            key={genre}
            href={`/media?genre=${encodeURIComponent(genre)}`}
            className="rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
          >
            {genre}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function MembershipBenefitsSection() {
  const benefits = [
    "Premium streaming access for protected titles",
    "Review publishing workflow with clear status tracking",
    "Watchlist and dashboard tools for ongoing discovery",
    "Role-based operations for admins and managers",
  ];

  return (
    <section className="section-block">
      <div className="surface-card grid gap-6 p-8 lg:grid-cols-[1fr_0.8fr] lg:p-10">
        <div>
          <p className="section-kicker">Membership</p>
          <h2 className="mt-3 text-3xl font-bold">Upgrade for richer interaction, not just access.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            The paid experience unlocks premium content, community actions, and workflow tools that make MovieHub feel complete.
          </p>
        </div>
        <div className="space-y-4">
          {benefits.map((benefit) => (
            <div key={benefit} className="rounded-2xl bg-muted/70 px-4 py-4 text-sm">
              {benefit}
            </div>
          ))}
          <Link href="/pricing" className={buttonVariants({ className: "rounded-full px-6" })}>
            Compare plans
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function EditorialSection() {
  const articles = [
    "How recommendation signals turn watchlists into better discovery",
    "Why moderation matters when a review platform starts to grow",
    "The anatomy of a detail page that actually helps users decide",
  ];

  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Editorial</p>
          <h2 className="mt-3 text-3xl font-bold">Thoughtful notes from the product and curation side.</h2>
        </div>
        <Link href="/blog" className={buttonVariants({ variant: "outline", className: "rounded-full" })}>
          Read the blog
        </Link>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article} className="surface-card p-6">
            <h3 className="text-xl font-semibold">{article}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Explore the product thinking behind MovieHub&apos;s search, moderation, and dashboard experiences.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SupportSection() {
  const items = [
    "Review publishing and moderation rules",
    "Subscription and billing support",
    "Profile editing and account recovery",
    "Help for admins and managers",
  ];

  return (
    <section className="section-block">
      <div className="surface-card flex flex-col gap-6 p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
        <div>
          <p className="section-kicker">Support</p>
          <h2 className="mt-3 text-3xl font-bold">Clear help paths for viewers, reviewers, and operators.</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item} className="rounded-2xl bg-muted/70 px-4 py-4 text-sm">
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const items = [
    {
      title: "Can guests browse the whole catalog?",
      body: "Yes. The explore and detail pages are public so visitors can inspect titles before creating an account.",
    },
    {
      title: "What powers the AI sections?",
      body: "Search suggestions and recommendations use ranking signals from genre overlap, ratings, watchlist behavior, and recent activity.",
    },
    {
      title: "How many roles are supported?",
      body: "MovieHub supports user, manager, and admin experiences with separate navigation and operational views.",
    },
  ];

  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold">A few answers before you click deeper.</h2>
        </div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.title} className="surface-card p-6">
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="section-block">
      <div className="surface-card overflow-hidden p-8 text-center lg:p-12">
        <p className="section-kicker">Start Watching Smarter</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          Create an account, save your next title, and let MovieHub do the heavy lifting.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
          Search, review, save, compare, and manage everything from a polished experience built for modern streaming discovery.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/auth/sign-up" className={buttonVariants({ className: "rounded-full px-6" })}>
            Create account
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "outline", className: "rounded-full px-6" })}
          >
            Talk to support
          </Link>
        </div>
      </div>
    </section>
  );
}
