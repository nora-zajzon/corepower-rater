"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CATEGORY_LABELS,
  LOCATION_REVIEW_CATEGORIES,
  categoryAverage,
  type LocationReviewCategory,
} from "@/lib/locationReviewTypes";

interface LocationReviewCardProps {
  id: string;
  parkingRating: number | null;
  showerRating: number | null;
  soapStocked: boolean | null;
  toiletRating: number | null;
  amenitiesStocked: boolean | null;
  changingAreaRating: number | null;
  flooringRating: number | null;
  mirrorsRating: number | null;
  weightsOrganization: number | null;
  weightsQuality: number | null;
  blocksCleanliness: number | null;
  blocksQuality: number | null;
  studioRoomCount: number | null;
  rentedMat: boolean;
  matQuality: number | null;
  matCleanliness: number | null;
  rentedTowel: boolean;
  towelQuality: number | null;
  towelCleanliness: number | null;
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

  const reviewData = props as unknown as Record<string, unknown>;

  const categories = LOCATION_REVIEW_CATEGORIES.filter((cat) => {
    if (cat === "mat") return props.rentedMat;
    if (cat === "towel") return props.rentedTowel;
    return true;
  });

  return (
    <div className="border border-card-border rounded-xl p-5 bg-card-bg">
      {/* Category badges + delete */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((cat: LocationReviewCategory) => {
            const avg = categoryAverage(reviewData, cat);
            if (avg === null) return null;
            return (
              <span
                key={cat}
                className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium"
              >
                {CATEGORY_LABELS[cat]}{" "}
                <span className="text-warm">&#9733;</span> {avg.toFixed(1)}
              </span>
            );
          })}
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

      {/* Boolean badges + room count */}
      {(props.soapStocked !== null ||
        props.amenitiesStocked !== null ||
        props.studioRoomCount !== null) && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {props.soapStocked !== null && (
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                props.soapStocked
                  ? "bg-badge-green-bg text-badge-green-text"
                  : "bg-badge-red-bg text-badge-red-text"
              }`}
            >
              Soap {props.soapStocked ? "Stocked" : "Not Stocked"}
            </span>
          )}
          {props.amenitiesStocked !== null && (
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                props.amenitiesStocked
                  ? "bg-badge-green-bg text-badge-green-text"
                  : "bg-badge-red-bg text-badge-red-text"
              }`}
            >
              Amenities{" "}
              {props.amenitiesStocked ? "Stocked" : "Not Stocked"}
            </span>
          )}
          {props.studioRoomCount !== null && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium">
              {props.studioRoomCount}{" "}
              {props.studioRoomCount === 1 ? "Room" : "Rooms"}
            </span>
          )}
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
