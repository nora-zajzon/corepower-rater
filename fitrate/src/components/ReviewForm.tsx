"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FITNESS_TYPES,
  FITNESS_TYPE_LABELS,
  HEAT_RATINGS,
  HEAT_RATING_LABELS,
  POOL_TYPES,
  POOL_TYPE_LABELS,
  EXPERIENCE_LEVELS,
  EXPERIENCE_LEVEL_LABELS,
  type FitnessType,
} from "@/lib/fitnessTypes";

export default function ReviewForm({
  instructorId,
}: {
  instructorId: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState(true);
  const [fitnessType, setFitnessType] = useState<FitnessType>("other");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Type-specific state
  const [yogaHeated, setYogaHeated] = useState(false);
  const [yogaHeatRating, setYogaHeatRating] = useState("");
  const [poolType, setPoolType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");

  if (!session) {
    return (
      <div className="border border-card-border rounded-lg p-4 bg-accent-light text-center">
        <p>
          <Link href="/login" className="text-accent hover:underline font-medium">
            Log in
          </Link>{" "}
          to leave a review.
        </p>
      </div>
    );
  }

  const buildTypeSpecific = () => {
    switch (fitnessType) {
      case "yoga":
        return {
          heated: yogaHeated,
          ...(yogaHeated && yogaHeatRating ? { heatRating: yogaHeatRating } : {}),
        };
      case "swimming":
        return poolType ? { poolType } : null;
      case "strength":
      case "bodybuilding":
        return experienceLevel ? { experienceLevel } : null;
      default:
        return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const typeSpecific = buildTypeSpecific();

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instructorId,
        rating,
        reviewText,
        wouldRecommend,
        fitnessType,
        typeSpecific,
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
    setWouldRecommend(true);
    setFitnessType("other");
    setSubmitting(false);
    router.refresh();
  };

  const inputClass =
    "w-full border border-input-border bg-card-bg rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent";
  const selectClass =
    "border border-input-border bg-card-bg rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-card-border rounded-lg p-4 bg-card-bg space-y-4"
    >
      <h3 className="font-semibold">Write a Review</h3>

      {error && (
        <p className="text-badge-red-text text-sm bg-badge-red-bg p-2 rounded">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl ${
                star <= rating ? "text-accent" : "text-input-border"
              }`}
            >
              &#9733;
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Type of Fitness
        </label>
        <select
          value={fitnessType}
          onChange={(e) => setFitnessType(e.target.value as FitnessType)}
          className={selectClass}
        >
          {FITNESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {FITNESS_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      {/* Yoga-specific questions */}
      {fitnessType === "yoga" && (
        <div className="space-y-3 pl-4 border-l-2 border-accent">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="heated"
              checked={yogaHeated}
              onChange={(e) => setYogaHeated(e.target.checked)}
              className="rounded accent-accent"
            />
            <label htmlFor="heated" className="text-sm">
              This is a heated yoga class
            </label>
          </div>
          {yogaHeated && (
            <div>
              <label className="block text-sm font-medium mb-1">
                How was the heat?
              </label>
              <select
                value={yogaHeatRating}
                onChange={(e) => setYogaHeatRating(e.target.value)}
                className={selectClass}
              >
                <option value="">Select...</option>
                {HEAT_RATINGS.map((hr) => (
                  <option key={hr} value={hr}>
                    {HEAT_RATING_LABELS[hr]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Swimming-specific questions */}
      {fitnessType === "swimming" && (
        <div className="space-y-3 pl-4 border-l-2 border-accent">
          <div>
            <label className="block text-sm font-medium mb-1">
              Pool Type
            </label>
            <select
              value={poolType}
              onChange={(e) => setPoolType(e.target.value)}
              className={selectClass}
            >
              <option value="">Select...</option>
              {POOL_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {POOL_TYPE_LABELS[pt]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Strength/Bodybuilding-specific questions */}
      {(fitnessType === "strength" || fitnessType === "bodybuilding") && (
        <div className="space-y-3 pl-4 border-l-2 border-accent">
          <div>
            <label className="block text-sm font-medium mb-1">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className={selectClass}
            >
              <option value="">Select...</option>
              {EXPERIENCE_LEVELS.map((el) => (
                <option key={el} value={el}>
                  {EXPERIENCE_LEVEL_LABELS[el]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Review</label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          required
          rows={4}
          className={inputClass}
          placeholder="Share your experience..."
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="recommend"
          checked={wouldRecommend}
          onChange={(e) => setWouldRecommend(e.target.checked)}
          className="rounded accent-accent"
        />
        <label htmlFor="recommend" className="text-sm">
          I would recommend this instructor
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
