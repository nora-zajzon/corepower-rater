"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-card-bg shadow-sm border-b border-card-border">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-accent">
          FitRate
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/search"
            className="text-muted hover:text-foreground"
          >
            Search
          </Link>
          <Link
            href="/add-instructor"
            className="text-muted hover:text-foreground"
          >
            Add Instructor
          </Link>
          {session ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted">
                {session.user.email}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm border border-card-border hover:bg-accent-light px-3 py-1.5 rounded"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-sm border border-card-border hover:bg-accent-light px-3 py-1.5 rounded"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="text-sm bg-accent hover:bg-accent-hover text-white px-3 py-1.5 rounded"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
