import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

const articles = [
  {
    slug: "how-moviehub-ranks-hidden-gems",
    title: "How MovieHub surfaces hidden gems without burying the classics",
    excerpt:
      "A closer look at how ratings, reviews, and watchlist signals shape our recommendation engine.",
    date: "May 3, 2026",
    category: "Product",
  },
  {
    slug: "building-a-review-community-that-stays-useful",
    title: "Building a review community that stays useful as it grows",
    excerpt:
      "Moderation workflows, spoiler flags, and publishing status all help reviews stay readable and trustworthy.",
    date: "April 28, 2026",
    category: "Community",
  },
  {
    slug: "what-makes-a-great-streaming-discovery-flow",
    title: "What makes a great streaming discovery flow",
    excerpt:
      "From hero search to related titles, every interaction should reduce friction and invite the next decision.",
    date: "April 17, 2026",
    category: "UX",
  },
];

export default function BlogPage() {
  return (
    <div className="section-block space-y-8">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Blog</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Notes on discovery, curation, and community.
          </h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.slug} className="surface-card flex flex-col p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              {article.category}
            </p>
            <h2 className="mt-4 text-2xl font-semibold">{article.title}</h2>
            <p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">
              {article.excerpt}
            </p>
            <div className="mt-6 flex items-center justify-between">
              <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                {article.date}
              </p>
              <Link href="/contact" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Request the full article
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
