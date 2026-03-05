"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CLASS_TYPES,
  CLASS_TYPE_LABELS,
  HEAT_SCALE_LABELS,
  HEAT_SCALE_MIN,
  HEAT_SCALE_MAX,
  TOO_HOT_THRESHOLD,
  TOO_HOT_REASONS,
  TOO_HOT_REASON_LABELS,
  POSITIVE_TAGS,
  NEGATIVE_TAGS,
  REVIEW_TAG_LABELS,
  type ClassType,
  type ReviewTag,
} from "@/lib/classTypes";

export default function ReviewForm({
  instructorId,
  suggestedLocation,
  onSuccess,
}: {
  instructorId: string;
  suggestedLocation?: string;
  onSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [addLocation, setAddLocation] = useState(!!suggestedLocation);
  const [locationName, setLocationName] = useState(suggestedLocation || "");
  const [rating, setRating] = useState(5);
  const [classType, setClassType] = useState<ClassType>("C1");
  const [isHeated, setIsHeated] = useState(false);
  const [heatRating, setHeatRating] = useState(3);
  const [tooHotReason, setTooHotReason] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [tags, setTags] = useState<ReviewTag[]>([]);
  const [showName, setShowName] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <div className="border border-card-border rounded-xl p-6 bg-card-bg text-center">
        <p className="text-sm text-muted">
          <Link href="/login" className="text-accent underline underline-offset-2 font-medium">
            Log in
          </Link>{" "}
          to leave a review.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (reviewText.trim().length < 100) {
      setError("Review must be at least 100 characters");
      return;
    }

    setSubmitting(true);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instructorId,
        ...(addLocation && locationName.trim() ? { locationName: locationName.trim() } : {}),
        rating,
        reviewText,
        classType,
        isHeated,
        heatRating: isHeated ? heatRating : null,
        tooHotReason:
          isHeated && heatRating >= TOO_HOT_THRESHOLD ? tooHotReason : null,
        tags,
        isAnonymous: !showName,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }

    setReviewText("");
    setRating(5);
    setClassType("C1");
    setIsHeated(false);
    setHeatRating(3);
    setTooHotReason("");
    setTags([]);
    setShowName(false);
    setSubmitting(false);
    router.refresh();
    onSuccess?.();
  };

  const inputClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted";
  const selectClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-card-border rounded-xl p-6 bg-card-bg space-y-5"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
        Write a Review
      </h3>

      {error && (
        <p className="text-badge-red-text text-sm bg-badge-red-bg px-3 py-2.5 rounded-lg">
          {error}
        </p>
      )}

      {suggestedLocation && (
        <div>
          <label className="flex items-center gap-2.5 cursor-pointer mb-2">
            <input
              type="checkbox"
              checked={addLocation}
              onChange={(e) => setAddLocation(e.target.checked)}
              className="w-4 h-4 rounded border-input-border accent-accent"
            />
            <span className="text-sm font-medium">
              Add a location for this instructor
            </span>
          </label>
          {addLocation && (
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className={inputClass}
              placeholder="e.g. South Loop, Lincoln Park"
            />
          )}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Rating</label>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl transition-colors ${
                star <= rating ? "text-warm" : "text-card-border"
              }`}
            >
              &#9733;
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Class Type</label>
        <select
          value={classType}
          onChange={(e) => setClassType(e.target.value as ClassType)}
          className={selectClass}
        >
          {CLASS_TYPES.map((type) => (
            <option key={type} value={type}>
              {CLASS_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Is it heated?</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsHeated(true)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              isHeated
                ? "bg-accent text-accent-fg"
                : "bg-accent-light text-muted hover:text-foreground"
            }`}
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => setIsHeated(false)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              !isHeated
                ? "bg-accent text-accent-fg"
                : "bg-accent-light text-muted hover:text-foreground"
            }`}
          >
            No
          </button>
        </div>
      </div>

      {isHeated && (
        <div className="space-y-4 pl-4 border-l-2 border-accent/30">
          <div>
            <label className="block text-sm font-medium mb-3">
              How was the heat?
            </label>
            <input
              type="range"
              min={HEAT_SCALE_MIN}
              max={HEAT_SCALE_MAX}
              step={1}
              value={heatRating}
              onChange={(e) => setHeatRating(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted mt-2">
              <span>Too cold</span>
              <span>Perfect</span>
              <span>Too hot</span>
            </div>
            <p className="text-center text-sm font-medium mt-2">
              {HEAT_SCALE_LABELS[heatRating]}
            </p>
          </div>

          {heatRating >= TOO_HOT_THRESHOLD && (
            <div>
              <label className="block text-sm font-medium mb-2">
                What made it too hot?
              </label>
              <select
                value={tooHotReason}
                onChange={(e) => setTooHotReason(e.target.value)}
                className={selectClass}
              >
                <option value="">Select a reason...</option>
                {TOO_HOT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {TOO_HOT_REASON_LABELS[reason]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Tags</label>
        <p className="text-xs text-muted mb-3">Select any that apply to this instructor</p>
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-muted uppercase tracking-wide mb-2">Positives</p>
            <div className="flex flex-wrap gap-1.5">
              {POSITIVE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setTags((prev) =>
                      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                    )
                  }
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                    tags.includes(tag)
                      ? "bg-badge-green-bg text-badge-green-text border-badge-green-text/20"
                      : "bg-surface border-input-border text-muted hover:text-foreground"
                  }`}
                >
                  <span>{tags.includes(tag) ? "−" : "+"}</span>
                  {REVIEW_TAG_LABELS[tag]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-muted uppercase tracking-wide mb-2">Negatives</p>
            <div className="flex flex-wrap gap-1.5">
              {NEGATIVE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setTags((prev) =>
                      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                    )
                  }
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                    tags.includes(tag)
                      ? "bg-badge-red-bg text-badge-red-text border-badge-red-text/20"
                      : "bg-surface border-input-border text-muted hover:text-foreground"
                  }`}
                >
                  <span>{tags.includes(tag) ? "−" : "+"}</span>
                  {REVIEW_TAG_LABELS[tag]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Review</label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          required
          minLength={100}
          rows={4}
          className={inputClass}
          placeholder="Share your experience..."
        />
        <p className={`text-xs mt-1.5 ${reviewText.trim().length >= 100 ? "text-muted" : "text-badge-red-text"}`}>
          {reviewText.trim().length}/100 characters minimum
        </p>
      </div>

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

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-accent hover:bg-accent-hover text-accent-fg py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {submitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
