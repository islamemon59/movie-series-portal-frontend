const faqs = [
  {
    title: "How do recommendations work?",
    body: "MovieHub combines your watchlist, reviews, favorite genres, and platform activity to generate tailored suggestions.",
  },
  {
    title: "Can I review premium titles without a subscription?",
    body: "You can browse any title, but premium features like writing reviews and comments are unlocked for signed-in members with the appropriate access.",
  },
  {
    title: "Why are some reviews pending?",
    body: "Reviews pass through moderation so spoiler-heavy, abusive, or low-quality submissions do not hurt the community experience.",
  },
  {
    title: "How can I update my profile?",
    body: "Use the Profile page in your dashboard to edit your name, email, and profile image.",
  },
];

export default function HelpPage() {
  return (
    <div className="section-block space-y-6">
      <div>
        <p className="section-kicker">Help</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          Answers for the most common MovieHub questions.
        </h1>
      </div>

      <div className="grid gap-4">
        {faqs.map((faq) => (
          <article key={faq.title} className="surface-card p-6">
            <h2 className="text-xl font-semibold">{faq.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{faq.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
