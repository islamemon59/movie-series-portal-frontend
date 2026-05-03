"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Film, Loader2 } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const facebookEnabled = process.env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED === "true";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState("");

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setSuccess("");
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await signUp.email({ name, email, password });
      if (result.error) {
        toast.error(result.error.message || "Sign up failed");
      } else {
        setSuccess("Account created successfully. Redirecting to your dashboard.");
        toast.success("Welcome to MovieHub.");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong while creating the account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    await signIn.social({ provider: "google", callbackURL: "/dashboard" });
  };

  const handleFacebookSignUp = async () => {
    await signIn.social({ provider: "facebook", callbackURL: "/dashboard" });
  };

  return (
    <div className="section-block flex items-center justify-center py-12">
      <Card className="surface-card w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Film className="h-6 w-6" />
          </div>
          <CardTitle className="mt-3 text-3xl">Create your MovieHub account</CardTitle>
          <CardDescription>
            Join to save watchlists, publish reviews, and unlock premium experiences.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className={`grid gap-3 ${facebookEnabled ? "sm:grid-cols-2" : ""}`}>
            <Button variant="outline" className="h-11 w-full rounded-full" onClick={handleGoogleSignUp}>
              Continue with Google
            </Button>
            {facebookEnabled ? (
              <Button variant="outline" className="h-11 w-full rounded-full" onClick={handleFacebookSignUp}>
                Continue with Facebook
              </Button>
            ) : null}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or sign up with email</span>
            </div>
          </div>

          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(event) => setName(event.target.value)} />
              {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
                {errors.password ? <p className="text-xs text-destructive">{errors.password}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
                {errors.confirmPassword ? <p className="text-xs text-destructive">{errors.confirmPassword}</p> : null}
              </div>
            </div>

            {success ? <p className="rounded-2xl bg-accent/40 px-4 py-3 text-sm">{success}</p> : null}

            <Button type="submit" className="h-11 w-full rounded-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create Account
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already registered?{" "}
            <Link href="/auth/sign-in" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
