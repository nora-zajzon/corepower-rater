"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CLASS_TYPE_SHORT_LABELS,
  HEAT_SCALE_LABELS,
  TOO_HOT_REASON_LABELS,
  type ClassType,
  type TooHotReason,
} from "@/lib/classTypes";

interface ReviewCardProps {
  id: string;
  rating: number;
  reviewText: string;
  classType: string;
  isHeated: boolean;
  heatRating: number | null;
  tooHotReason: string | null;
  isAnonymous: boolean;
  createdAt: string;
  user: { id: string; name?: string | null; email: string };
}

export default function ReviewCard({
  id,
  rating,
  reviewText,
  classType,
  isHeated,
  heatRating,
  tooHotReason,
  isAnonymous,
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

  return (
    <div className="border border-card-border rounded-xl p-5 bg-card-bg min-w-0">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-0.5 text-warm text-sm">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className={star > rating ? "opacity-20" : ""}>
                &#9733;
              </span>
            ))}
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium">
            {CLASS_TYPE_SHORT_LABELS[classType as ClassType] || classType}
          </span>
          {isHeated && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-badge-green-bg text-badge-green-text font-medium">
              Heated
            </span>
          )}
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-xs text-muted hover:text-badge-red-text transition-colors shrink-0"
          >
            Delete
          </button>
        )}
      </div>
      {isHeated && heatRating !== null && (
        <p className="text-xs text-muted mt-2">
          Heat: {HEAT_SCALE_LABELS[heatRating] || heatRating}
          {tooHotReason && (
            <span>
              {" / "}
              {TOO_HOT_REASON_LABELS[tooHotReason as TooHotReason] ||
                tooHotReason}
            </span>
          )}
        </p>
      )}
      <p className="mt-3 text-sm leading-relaxed break-words [overflow-wrap:anywhere]">{reviewText}</p>
      <div className="text-xs text-muted mt-3 pt-3 border-t border-card-border">
        {isAnonymous ? "Anonymous" : (user.name || user.email)} &middot;{" "}
        {new Date(createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </div>
    </div>
  );
}
