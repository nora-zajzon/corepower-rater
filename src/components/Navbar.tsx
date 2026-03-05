"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="border-b border-card-border">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-sm font-bold tracking-tight text-accent">
          CorePower Rater
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/search"
            className="text-sm text-muted hover:text-accent transition-colors"
          >
            Search
          </Link>
          <Link
            href="/add-instructor"
            className="text-sm text-muted hover:text-accent transition-colors"
          >
            Review
          </Link>
          {session && (
            <Link
              href="/my-lists"
              className="text-sm text-muted hover:text-accent transition-colors"
            >
              My Lists
            </Link>
          )}
          {session ? (
            <button
              onClick={() => signOut()}
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/login"
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
