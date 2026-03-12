"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LOCATION_TAG_GROUPS,
  LOCATION_TAG_LABELS,
  POSITIVE_LOCATION_TAGS,
  type LocationReviewTag,
} from "@/lib/locationReviewTypes";

function StarPicker({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        {label}
        {required && <span className="text-badge-red-text ml-1">*</span>}
      </label>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star === value ? 0 : star)}
            className={`text-2xl transition-colors ${
              value > 0 && star <= value ? "text-warm" : "text-card-border"
            }`}
          >
            &#9733;
          </button>
        ))}
        {value > 0 && (
          <span className="text-xs text-muted self-center ml-1">
            {value}/5
          </span>
        )}
      </div>
    </div>
  );
}

export default function LocationReviewForm({
  locationId,
  onSuccess,
}: {
  locationId: string;
  onSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const router = useRouter();

  const [parkingRating, setParkingRating] = useState(0);
  const [cleanlinessRating, setCleanlinessRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<LocationReviewTag[]>([]);
  const [studioRoomCount, setStudioRoomCount] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [showName, setShowName] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <div className="border border-card-border rounded-xl p-6 bg-card-bg text-center">
        <p className="text-sm text-muted">
          <Link
            href="/login"
            className="text-accent underline underline-offset-2 font-medium"
          >
            Log in
          </Link>{" "}
          to leave a location review.
        </p>
      </div>
    );
  }

  const toggleTag = (tag: LocationReviewTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (parkingRating === 0) {
      setError("Parking rating is required");
      setSubmitting(false);
      return;
    }

    if (cleanlinessRating === 0) {
      setError("Cleanliness rating is required");
      setSubmitting(false);
      return;
    }

    if (reviewText.trim().length < 50) {
      setError("Review must be at least 50 characters");
      setSubmitting(false);
      return;
    }

    if (reviewText.trim().length > 500) {
      setError("Review must be at most 500 characters");
      setSubmitting(false);
      return;
    }

    const res = await fetch("/api/location-reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locationId,
        parkingRating,
        cleanlinessRating,
        tags: selectedTags,
        studioRoomCount: studioRoomCount || null,
        reviewText: reviewText.trim(),
        isAnonymous: !showName,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }

    setParkingRating(0);
    setCleanlinessRating(0);
    setSelectedTags([]);
    setStudioRoomCount(null);
    setReviewText("");
    setShowName(false);
    setSubmitting(false);
    router.refresh();
    onSuccess?.();
  };

  const inputClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-card-border rounded-xl p-6 bg-card-bg space-y-5"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
        Review This Location
      </h3>

      {error && (
        <p className="text-badge-red-text text-sm bg-badge-red-bg px-3 py-2.5 rounded-lg">
          {error}
        </p>
      )}

      {/* Mandatory Ratings */}
      <div className="space-y-3">
        <StarPicker
          label="Parking"
          value={parkingRating}
          onChange={setParkingRating}
          required
        />
        <StarPicker
          label="Cleanliness"
          value={cleanlinessRating}
          onChange={setCleanlinessRating}
          required
        />
      </div>

      {/* Tags by category */}
      {LOCATION_TAG_GROUPS.map((group) => (
        <div key={group.label} className="space-y-2">
          <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
            {group.label}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {[...group.positive, ...group.negative].map((tag) => {
              const isSelected = selectedTags.includes(tag);
              const isPositive = (
                POSITIVE_LOCATION_TAGS as readonly string[]
              ).includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all ${
                    isSelected
                      ? isPositive
                        ? "bg-badge-green-bg text-badge-green-text ring-1 ring-badge-green-text/30"
                        : "bg-badge-red-bg text-badge-red-text ring-1 ring-badge-red-text/30"
                      : "bg-accent-light text-muted hover:text-foreground"
                  }`}
                >
                  {LOCATION_TAG_LABELS[tag]}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Studio Room Count */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Number of Studio Rooms (optional)
        </label>
        <input
          type="number"
          min={1}
          value={studioRoomCount ?? ""}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            setStudioRoomCount(isNaN(val) ? null : Math.max(1, val));
          }}
          className={inputClass}
          placeholder="e.g. 2"
        />
      </div>

      {/* Review */}
      <div>
        <label className="block text-sm font-medium mb-2">Review</label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          required
          minLength={50}
          maxLength={500}
          rows={4}
          className={inputClass}
          placeholder="Share your thoughts about this location..."
        />
        <p
          className={`text-xs mt-1.5 ${
            reviewText.trim().length >= 50 ? "text-muted" : "text-badge-red-text"
          }`}
        >
          {reviewText.trim().length}/500 characters (min 50)
        </p>
      </div>

      {/* Anonymous */}
      <label className="flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={showName}
          onChange={(e) => setShowName(e.target.checked)}
          className="w-4 h-4 rounded border-input-border accent-accent"
        />
        <span className="text-sm text-muted">
          Show my name on this review{" "}
          <span className="text-xs">(anonymous by default)</span>
        </span>
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-accent hover:bg-accent-hover text-accent-fg py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {submitting ? "Submitting..." : "Submit Location Review"}
      </button>
    </form>
  );
}
