"use client";

import { useState } from "react";
import ReviewCard from "./ReviewCard";
import { CLASS_TYPE_SHORT_LABELS, type ClassType } from "@/lib/classTypes";

interface Review {
  id: string;
  rating: number;
  reviewText: string;
  classType: string;
  isHeated: boolean;
  heatRating: number | null;
  tooHotReason: string | null;
  tags: string[];
  isAnonymous: boolean;
  createdAt: string;
  user: { id: string; name?: string | null; email: string };
}

export default function ReviewFilterList({
  reviews,
  classTypeCounts,
}: {
  reviews: Review[];
  classTypeCounts: Record<string, number>;
}) {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filtered = activeFilter
    ? reviews.filter((r) => r.classType === activeFilter)
    : reviews;

  const sortedTypes = Object.entries(classTypeCounts).sort(
    (a, b) => b[1] - a[1]
  );

  if (reviews.length === 0) {
    return (
      <p className="text-sm text-muted py-8 text-center">
        No reviews yet. Be the first!
      </p>
    );
  }

  return (
    <>
      {sortedTypes.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveFilter(null)}
            className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
              activeFilter === null
                ? "bg-accent text-white"
                : "bg-accent-light text-foreground hover:bg-accent/20"
            }`}
          >
            All ({reviews.length})
          </button>
          {sortedTypes.map(([type, count]) => (
            <button
              key={type}
              onClick={() =>
                setActiveFilter(activeFilter === type ? null : type)
              }
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                activeFilter === type
                  ? "bg-accent text-white"
                  : "bg-accent-light text-foreground hover:bg-accent/20"
              }`}
            >
              {CLASS_TYPE_SHORT_LABELS[type as ClassType] || type} ({count})
            </button>
          ))}
        </div>
      )}
      <div className="space-y-3">
        {filtered.map((review) => (
          <ReviewCard key={review.id} {...review} />
        ))}
      </div>
    </>
  );
}
