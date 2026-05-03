"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Film, Loader2 } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const demoCredentials = {
  email: "admin@moviehub.com",
  password: "Admin@123456",
};
const facebookEnabled = process.env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED === "true";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState("");

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleEmailSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setSuccess("");
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await signIn.email({ email, password });
      if (result.error) {
        toast.error(result.error.message || "Sign in failed");
      } else {
        setSuccess("Signed in successfully. Redirecting to your dashboard.");
        toast.success("Welcome back.");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    await signIn.social({ provider: "google", callbackURL: "/dashboard" });
  };

  const handleFacebookSignIn = async () => {
    await signIn.social({ provider: "facebook", callbackURL: "/dashboard" });
  };

  return (
    <div className="section-block flex items-center justify-center py-12">
      <Card className="surface-card w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Film className="h-6 w-6" />
          </div>
          <CardTitle className="mt-3 text-3xl">Sign in to MovieHub</CardTitle>
          <CardDescription>
            Continue with social auth or use the demo credentials for a guided review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className={`grid gap-3 ${facebookEnabled ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <Button variant="outline" className="h-11 rounded-full" onClick={handleGoogleSignIn}>
              Continue with Google
            </Button>
            {facebookEnabled ? (
              <Button variant="outline" className="h-11 rounded-full" onClick={handleFacebookSignIn}>
                Continue with Facebook
              </Button>
            ) : null}
            <Button
              variant="outline"
              className="h-11 rounded-full"
              onClick={() => {
                setEmail(demoCredentials.email);
                setPassword(demoCredentials.password);
                setErrors({});
                setSuccess("Demo credentials applied. Press Sign In to continue.");
              }}
            >
              Demo Login
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or use email</span>
            </div>
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              {errors.password ? <p className="text-xs text-destructive">{errors.password}</p> : null}
            </div>

            {success ? <p className="rounded-2xl bg-accent/40 px-4 py-3 text-sm">{success}</p> : null}

            <Button type="submit" className="h-11 w-full rounded-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Sign In
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Need an account?{" "}
            <Link href="/auth/sign-up" className="font-medium text-primary hover:underline">
              Create one
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
