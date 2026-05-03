import { Clapperboard, Radar, Sparkles, Users } from "lucide-react";

const pillars = [
  {
    title: "Curated Discovery",
    description:
      "MovieHub blends editorial picks, community reviews, and recommendation signals so people find great stories faster.",
    icon: Clapperboard,
  },
  {
    title: "AI-Assisted Search",
    description:
      "Our smart search surfaces likely matches, trending titles, and tailored suggestions while you type.",
    icon: Sparkles,
  },
  {
    title: "Signal Over Noise",
    description:
      "Ratings, review status, and platform metadata are structured to help viewers compare choices with confidence.",
    icon: Radar,
  },
  {
    title: "Community First",
    description:
      "Watchlists, reviews, and role-based moderation keep the platform useful for both everyday viewers and admins.",
    icon: Users,
  },
];

export default function AboutPage() {
  return (
    <div className="section-block space-y-10">
      <section className="surface-card overflow-hidden p-8 sm:p-12">
        <p className="section-kicker">About</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          MovieHub is built for people who want better movie discovery, not endless scrolling.
        </h1>
        <p className="mt-5 max-w-3xl text-lg text-muted-foreground">
          The platform combines verified metadata, community reviews, subscription access,
          and AI-assisted recommendations into a single experience for browsing movies and series.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article key={pillar.title} className="surface-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">{pillar.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {pillar.description}
              </p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
