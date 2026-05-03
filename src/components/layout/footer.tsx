"use client";

import Link from "next/link";
import { Film, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { href: "/media", label: "Explore Library" },
      { href: "/pricing", label: "Membership" },
      { href: "/blog", label: "Editorial Picks" },
      { href: "/about", label: "About MovieHub" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/help", label: "Help Center" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-8 border-t border-border/70 bg-card/70">
      <div className="shell-container py-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg font-bold">MovieHub</p>
                <p className="text-sm text-muted-foreground">
                  Smart discovery, trusted ratings, and premium streaming picks in one place.
                </p>
              </div>
            </Link>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                88 Cinema Lane, Dhaka Creative District
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <a href="mailto:hello@moviehub.app" className="hover:text-foreground">
                  hello@moviehub.app
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <a href="tel:+8801700000000" className="hover:text-foreground">
                  +880 17 0000 0000
                </a>
              </p>
            </div>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {group.title}
              </h3>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Community
            </h3>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                <Globe className="h-4 w-4" />
                Website
              </a>
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                <MessageCircle className="h-4 w-4" />
                Community
              </a>
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                <Mail className="h-4 w-4" />
                Newsletter
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/70 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MovieHub. Built for thoughtful movie discovery.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
