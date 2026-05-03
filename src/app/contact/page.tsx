"use client";

import { useState } from "react";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (form.subject.trim().length < 4) nextErrors.subject = "Subject should be at least 4 characters.";
    if (form.message.trim().length < 20) nextErrors.message = "Message should be at least 20 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSuccess("");

    if (!validate()) return;

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setLoading(false);
    setSuccess("Thanks. Your message has been queued for the MovieHub support team.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="section-block grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="surface-card p-8">
        <p className="section-kicker">Contact</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Talk to the team behind MovieHub.</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Reach out about subscriptions, moderation, partnerships, or product questions.
        </p>

        <div className="mt-8 space-y-4 text-sm">
          <p className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-primary" />
            hello@moviehub.app
          </p>
          <p className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-primary" />
            +880 17 0000 0000
          </p>
          <p className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-primary" />
            Dhaka Creative District, Bangladesh
          </p>
        </div>
      </section>

      <section className="surface-card p-8">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              />
              {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
              {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={form.subject}
              onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
            />
            {errors.subject ? <p className="text-xs text-destructive">{errors.subject}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              rows={6}
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
            />
            {errors.message ? <p className="text-xs text-destructive">{errors.message}</p> : null}
          </div>

          {success ? <p className="rounded-2xl bg-accent/40 px-4 py-3 text-sm">{success}</p> : null}

          <Button type="submit" className="rounded-full px-6" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Send Message
          </Button>
        </form>
      </section>
    </div>
  );
}
