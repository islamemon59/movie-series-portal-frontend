export default function PrivacyPage() {
  return (
    <div className="section-block">
      <article className="surface-card max-w-4xl p-8 sm:p-10">
        <p className="section-kicker">Privacy</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            MovieHub stores account details, session data, watchlist activity, and reviews so the
            platform can personalize discovery and keep moderation accountable.
          </p>
          <p>
            We use usage signals such as ratings, review history, and saved titles to improve search
            suggestions and recommendation quality. Payment processing is handled securely through Stripe.
          </p>
          <p>
            You can request profile updates from your dashboard, and you can contact us from the support
            page for questions related to data handling.
          </p>
        </div>
      </article>
    </div>
  );
}
