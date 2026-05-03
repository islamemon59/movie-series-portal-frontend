"use client";

import Link from "next/link";
import { LockKeyhole, ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function SignInRequiredState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="surface-card p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <LockKeyhole className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/auth/sign-in" className={buttonVariants({ className: "rounded-full px-6" })}>
          Sign In
        </Link>
        <Link
          href="/auth/sign-up"
          className={buttonVariants({ variant: "outline", className: "rounded-full px-6" })}
        >
          Create Account
        </Link>
      </div>
    </div>
  );
}

export function RoleRequiredState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="surface-card p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      <div className="mt-6 flex justify-center">
        <Link href="/" className={buttonVariants({ variant: "outline", className: "rounded-full px-6" })}>
          Return Home
        </Link>
      </div>
    </div>
  );
}
