"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  FITNESS_TYPE_LABELS,
  HEAT_RATING_LABELS,
  POOL_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  type FitnessType,
  type YogaSpecific,
  type SwimmingSpecific,
  type StrengthSpecific,
} from "@/lib/fitnessTypes";

interface ReviewCardProps {
  id: string;
  rating: number;
  reviewText: string;
  wouldRecommend: boolean;
  fitnessType: string;
  typeSpecific: Record<string, unknown> | null;
  createdAt: string;
  user: { id: string; name?: string | null; email: string };
}

export default function ReviewCard({
  id,
  rating,
  reviewText,
  wouldRecommend,
  fitnessType,
  typeSpecific,
  createdAt,
  user,
}: ReviewCardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const isOwner = session?.user?.id === user.id;

  const handleDelete = async () => {
    if (!confirm("Delete this review?")) return;
    await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    router.refresh();
  };

  const renderTypeSpecific = () => {
    if (!typeSpecific) return null;
    const parts: string[] = [];

    if (fitnessType === "yoga") {
      const data = typeSpecific as unknown as YogaSpecific;
      if (data.heated) {
        parts.push("Heated");
        if (data.heatRating && data.heatRating in HEAT_RATING_LABELS) {
          parts.push(HEAT_RATING_LABELS[data.heatRating as keyof typeof HEAT_RATING_LABELS]);
        }
      } else {
        parts.push("Not heated");
      }
    } else if (fitnessType === "swimming") {
      const data = typeSpecific as unknown as SwimmingSpecific;
      if (data.poolType && data.poolType in POOL_TYPE_LABELS) {
        parts.push(POOL_TYPE_LABELS[data.poolType as keyof typeof POOL_TYPE_LABELS]);
      }
    } else if (fitnessType === "strength" || fitnessType === "bodybuilding") {
      const data = typeSpecific as unknown as StrengthSpecific;
      if (data.experienceLevel && data.experienceLevel in EXPERIENCE_LEVEL_LABELS) {
        parts.push(EXPERIENCE_LEVEL_LABELS[data.experienceLevel as keyof typeof EXPERIENCE_LEVEL_LABELS]);
      }
    }

    if (parts.length === 0) return null;
    return (
      <span className="text-xs text-muted">
        {parts.join(" · ")}
      </span>
    );
  };

  return (
    <div className="border border-card-border rounded-lg p-4 bg-card-bg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex text-accent">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star}>{star <= rating ? "\u2605" : "\u2606"}</span>
            ))}
          </div>
          <span className="text-xs px-2 py-0.5 rounded bg-accent-light text-accent font-medium">
            {FITNESS_TYPE_LABELS[fitnessType as FitnessType] || fitnessType}
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded ${
              wouldRecommend
                ? "bg-badge-green-bg text-badge-green-text"
                : "bg-badge-red-bg text-badge-red-text"
            }`}
          >
            {wouldRecommend ? "Recommends" : "Doesn't recommend"}
          </span>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-badge-red-text hover:opacity-80 text-sm"
          >
            Delete
          </button>
        )}
      </div>
      {renderTypeSpecific()}
      <p className="mt-2 mb-2">{reviewText}</p>
      <div className="text-xs text-muted">
        {user.name || user.email} &middot;{" "}
        {new Date(createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}
