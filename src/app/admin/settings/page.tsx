"use client";

import { useSession } from "@/lib/auth-client";
import { RoleRequiredState, SignInRequiredState } from "@/components/ui/access-state";

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role as string | undefined;

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to view admin notes"
        description="Operational notes are only visible to authenticated administrator accounts."
      />
    );
  }

  if (role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Admin access required"
        description="This operations page is reserved for administrator accounts."
      />
    );
  }

  return (
    <div className="surface-card p-8">
      <p className="section-kicker">Operations</p>
      <h1 className="mt-3 text-3xl font-bold">Admin Notes</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
        <p>Use the admin workspace to manage titles, moderate reviews, and review user activity with pagination and filters.</p>
        <p>The dashboard charts reflect live counts from the API, so changes in users, reviews, or subscriptions appear automatically.</p>
        <p>Manager-facing analytics are separated into a lighter operational view for trend monitoring and content health.</p>
      </div>
    </div>
  );
}
