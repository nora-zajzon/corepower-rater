"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  LOCATION_TAG_LABELS,
  POSITIVE_LOCATION_TAGS,
  type LocationReviewTag,
} from "@/lib/locationReviewTypes";

interface LocationReviewCardProps {
  id: string;
  parkingRating: number | null;
  cleanlinessRating: number | null;
  tags: string[];
  studioRoomCount: number | null;
  reviewText: string | null;
  isAnonymous: boolean;
  createdAt: string;
  user: { id: string; name?: string | null; email: string };
}

export default function LocationReviewCard(props: LocationReviewCardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const isOwner = session?.user?.id === props.user.id;

  const handleDelete = async () => {
    if (!confirm("Delete this location review?")) return;
    await fetch(`/api/location-reviews/${props.id}`, { method: "DELETE" });
    router.refresh();
  };

  const renderStars = (label: string, rating: number | null) => {
    if (rating === null) return null;
    return (
      <span className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium">
        {label}{" "}
        <span className="text-warm">&#9733;</span> {rating}/5
      </span>
    );
  };

  return (
    <div className="border border-card-border rounded-xl p-5 bg-card-bg">
      {/* Star ratings + delete */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {renderStars("Parking", props.parkingRating)}
          {renderStars("Cleanliness", props.cleanlinessRating)}
          {props.studioRoomCount !== null && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium">
              {props.studioRoomCount}{" "}
              {props.studioRoomCount === 1 ? "Room" : "Rooms"}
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

      {/* Tags */}
      {props.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {props.tags.map((tag) => {
            const isPositive = (
              POSITIVE_LOCATION_TAGS as readonly string[]
            ).includes(tag);
            return (
              <span
                key={tag}
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  isPositive
                    ? "bg-badge-green-bg text-badge-green-text"
                    : "bg-badge-red-bg text-badge-red-text"
                }`}
              >
                {LOCATION_TAG_LABELS[tag as LocationReviewTag] || tag}
              </span>
            );
          })}
        </div>
      )}

      {/* Review text */}
      {props.reviewText && (
        <p className="mt-3 text-sm leading-relaxed">{props.reviewText}</p>
      )}

      {/* Footer */}
      <div className="text-xs text-muted mt-3 pt-3 border-t border-card-border">
        {props.isAnonymous
          ? "Anonymous"
          : props.user.name || props.user.email}{" "}
        &middot;{" "}
        {new Date(props.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </div>
    </div>
  );
}
