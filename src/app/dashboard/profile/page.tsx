"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignInRequiredState } from "@/components/ui/access-state";
import { toast } from "sonner";
import type { UserProfile } from "@/types";

type ProfileFormState = {
  name: string;
  email: string;
  image: string;
};

function getProfileForm(profile?: UserProfile): ProfileFormState {
  return {
    name: profile?.name ?? "",
    email: profile?.email ?? "",
    image: profile?.image ?? "",
  };
}

export default function DashboardProfilePage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get<{ data: UserProfile }>("/users/me");
      return res.data.data;
    },
    enabled: !!session?.user,
  });

  const [draft, setDraft] = useState<ProfileFormState | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = draft ?? getProfileForm(profile);

  const mutation = useMutation({
    mutationFn: () => api.patch("/users/me", form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated successfully.");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error(error.response?.data?.message || "Could not update the profile.");
    },
  });

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please enter a valid name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Please enter a valid email.";
    if (form.image && !/^https?:\/\//.test(form.image)) nextErrors.image = "Image URL must start with http or https.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    mutation.mutate();
  };

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to edit your profile"
        description="Update your name, email, and avatar from this page after signing in."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="grid gap-6 xl:grid-cols-[1fr_0.7fr]">
        <section className="surface-card p-8">
          <div className="h-4 w-24 rounded-full bg-muted" />
          <div className="mt-4 h-10 w-72 rounded-full bg-muted" />
          <div className="mt-8 grid gap-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-4 w-28 rounded-full bg-muted" />
                <div className="h-10 w-full rounded-2xl bg-muted" />
              </div>
            ))}
          </div>
        </section>
        <section className="surface-card p-8">
          <div className="h-40 rounded-[1.75rem] bg-muted" />
          <div className="mt-6 grid gap-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-16 rounded-2xl bg-muted" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <section className="surface-card p-8 sm:p-10">
        <p className="section-kicker">Profile</p>
        <h1 className="mt-3 text-3xl font-bold">We could not load your profile yet</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Your account page is available, but the latest profile data did not arrive from the
          server. Try again and we will reload your information.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button className="rounded-full px-6" onClick={() => refetch()}>
            Try Again
          </Button>
          <Button variant="outline" className="rounded-full px-6" onClick={() => queryClient.invalidateQueries({ queryKey: ["profile"] })}>
            Refresh Session
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.7fr]">
      <section className="surface-card p-8">
        <p className="section-kicker">Profile</p>
        <h1 className="mt-3 text-3xl font-bold">Edit your account details</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Keep your MovieHub identity current so reviews, watchlist activity, and dashboard
          insights stay tied to the right profile.
        </p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              id="profile-name"
              value={form.name}
              onChange={(event) =>
                setDraft((current) => ({ ...(current ?? getProfileForm(profile)), name: event.target.value }))
              }
            />
            {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              value={form.email}
              onChange={(event) =>
                setDraft((current) => ({ ...(current ?? getProfileForm(profile)), email: event.target.value }))
              }
            />
            {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-image">Profile image URL</Label>
            <Input
              id="profile-image"
              placeholder="https://example.com/avatar.jpg"
              value={form.image}
              onChange={(event) =>
                setDraft((current) => ({ ...(current ?? getProfileForm(profile)), image: event.target.value }))
              }
            />
            {errors.image ? <p className="text-xs text-destructive">{errors.image}</p> : null}
          </div>

          <Button type="submit" className="rounded-full px-6" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save changes
          </Button>
        </form>
      </section>

      <section className="surface-card p-8">
        <p className="section-kicker">Account Summary</p>
        <div className="mt-6 rounded-[1.75rem] bg-muted/70 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold">{profile.name}</p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Role: <span className="font-medium text-foreground">{profile.role}</span>
          </p>
        </div>
        <div className="mt-6 space-y-4 text-sm">
          <div className="rounded-2xl bg-muted/70 px-4 py-4">
            Reviews written: {profile._count.reviews}
          </div>
          <div className="rounded-2xl bg-muted/70 px-4 py-4">
            Comments posted: {profile._count.comments}
          </div>
          <div className="rounded-2xl bg-muted/70 px-4 py-4">
            Watchlist items: {profile._count.watchlist}
          </div>
          <div className="rounded-2xl bg-muted/70 px-4 py-4">
            Subscription records: {profile._count.subscriptions}
          </div>
        </div>
      </section>
    </div>
  );
}
