export default function TermsPage() {
  return (
    <div className="section-block">
      <article className="surface-card max-w-4xl p-8 sm:p-10">
        <p className="section-kicker">Terms</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Terms of Service</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            MovieHub is intended for lawful browsing, reviewing, and subscription management. Users are
            responsible for the accuracy and tone of any review or comment they publish.
          </p>
          <p>
            Administrative and manager tools are provided for moderation, catalog management, and operational
            analytics. Abuse of those features may result in access removal.
          </p>
          <p>
            Subscription billing, renewals, and cancellations follow the rules configured in Stripe and
            displayed during checkout.
          </p>
        </div>
      </article>
    </div>
  );
}
