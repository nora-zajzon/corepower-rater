"use client";

import { useSession } from "next-auth/react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type PreferenceType = "favorite" | "dislike";

export default function PreferenceButton({
  instructorId,
  locationId,
  currentPreference,
}: {
  instructorId?: string;
  locationId?: string;
  currentPreference: PreferenceType | null;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [preference, setPreference] = useState<PreferenceType | null>(currentPreference);
  const [isPending, startTransition] = useTransition();

  async function toggle(type: PreferenceType) {
    if (!session) {
      const params = new URLSearchParams({ prefType: type });
      if (instructorId) params.set("instructorId", instructorId);
      if (locationId) params.set("locationId", locationId);
      router.push(`/login?${params.toString()}`);
      return;
    }

    const isActive = preference === type;

    if (isActive) {
      setPreference(null);
      await fetch("/api/preferences", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, instructorId, locationId }),
      });
    } else {
      setPreference(type);
      await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, instructorId, locationId }),
      });
    }

    startTransition(() => router.refresh());
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => toggle("favorite")}
        disabled={isPending}
        title={preference === "favorite" ? "Remove from favorites" : "Add to favorites"}
        className={`p-1.5 rounded-lg transition-colors ${
          preference === "favorite"
            ? "text-red-500"
            : "text-muted hover:text-red-400"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={preference === "favorite" ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={2}
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
      </button>
      <button
        onClick={() => toggle("dislike")}
        disabled={isPending}
        title={preference === "dislike" ? "Remove from dislikes" : "Add to dislikes"}
        className={`p-1.5 rounded-lg transition-colors ${
          preference === "dislike"
            ? "text-foreground"
            : "text-muted hover:text-foreground"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={preference === "dislike" ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={2}
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.498 15.25H4.372c-1.026 0-1.945-.694-2.054-1.715a12.137 12.137 0 01-.068-1.285c0-2.848.992-5.464 2.649-7.521C5.287 4.247 5.886 4 6.504 4h4.016a4.5 4.5 0 011.423.23l3.114 1.04a4.5 4.5 0 001.423.23h1.294M7.498 15.25c.618 0 .991.724.725 1.282A7.471 7.471 0 007.5 19.75 2.25 2.25 0 009.75 22a.75.75 0 00.75-.75v-.633c0-.573.11-1.14.322-1.672.304-.76.93-1.33 1.653-1.715a9.04 9.04 0 002.86-2.4c.498-.634 1.226-1.08 2.032-1.08h.384m-10.253 1.5H9.7m8.075-9.75c.01.05.027.1.05.148.593 1.2.925 2.55.925 3.977 0 1.487-.36 2.89-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398C20.613 14.547 19.833 15 19 15h-1.053c-.472 0-.745-.556-.5-.96a8.95 8.95 0 00.303-.54"
          />
        </svg>
      </button>
    </div>
  );
}
