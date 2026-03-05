"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const prefType = searchParams.get("prefType");
  const instructorId = searchParams.get("instructorId");
  const locationId = searchParams.get("locationId");
  const hasPendingPref = prefType && (instructorId || locationId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError("Invalid email or password");
    } else {
      if (hasPendingPref) {
        await fetch("/api/preferences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: prefType, instructorId, locationId }),
        });
        router.push("/my-lists");
      } else {
        router.push("/");
      }
      router.refresh();
    }
  };

  const inputClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted";

  return (
    <div className="max-w-sm mx-auto pt-24">
      <h1 className="text-2xl font-bold tracking-tight text-center mb-8">
        Log in
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="text-badge-red-text text-sm bg-badge-red-bg px-3 py-2.5 rounded-lg">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-accent hover:bg-accent-hover text-accent-fg py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Log in
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href={hasPendingPref ? `/signup?${searchParams.toString()}` : "/signup"}
          className="text-accent underline underline-offset-2 font-medium"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
