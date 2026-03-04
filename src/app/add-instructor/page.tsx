"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import InstructorMatchPanel from "@/components/InstructorMatchPanel";
import {
  CLASS_TYPES,
  CLASS_TYPE_LABELS,
  HEAT_SCALE_LABELS,
  HEAT_SCALE_MIN,
  HEAT_SCALE_MAX,
  TOO_HOT_THRESHOLD,
  TOO_HOT_REASONS,
  TOO_HOT_REASON_LABELS,
  type ClassType,
} from "@/lib/classTypes";

interface Location {
  id: string;
  name: string;
}

interface Instructor {
  id: string;
  name: string;
  location: string;
}

interface MatchResult {
  id: string;
  name: string;
  locations: string[];
  reviewCount: number;
  sameRegion: boolean;
  alreadyAtLocation: boolean;
}

export default function AddReviewPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [locationName, setLocationName] = useState("");
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const locationRef = useRef<HTMLDivElement>(null);
  const selectedLocationId = allLocations.find(
    (l) => l.name.toLowerCase() === locationName.toLowerCase()
  )?.id;

  const [instructorName, setInstructorName] = useState("");
  const [locationInstructors, setLocationInstructors] = useState<Instructor[]>([]);
  const [showInstructorSuggestions, setShowInstructorSuggestions] = useState(false);
  const instructorRef = useRef<HTMLDivElement>(null);

  // Match detection state
  const [matchedInstructors, setMatchedInstructors] = useState<MatchResult[]>([]);
  const [matchDismissed, setMatchDismissed] = useState(false);
  const matchDebounceRef = useRef<NodeJS.Timeout>(null);

  const [rating, setRating] = useState(5);
  const [classType, setClassType] = useState<ClassType>("C1");
  const [isHeated, setIsHeated] = useState(false);
  const [heatRating, setHeatRating] = useState(3);
  const [tooHotReason, setTooHotReason] = useState("");
  const [reviewText, setReviewText] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/locations")
      .then((res) => res.json())
      .then((data) => setAllLocations(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!locationName) {
      setLocationInstructors([]);
      return;
    }
    const matchedLocation = allLocations.find(
      (l) => l.name.toLowerCase() === locationName.toLowerCase()
    );
    if (matchedLocation) {
      fetch(`/api/instructors?q=${encodeURIComponent(locationName)}`)
        .then((res) => res.json())
        .then((data) => setLocationInstructors(data))
        .catch(() => {});
    }
  }, [locationName, allLocations]);

  // Check for instructor matches when name changes
  const checkForMatches = useCallback(
    (name: string) => {
      if (name.length < 2 || !locationName) {
        setMatchedInstructors([]);
        return;
      }

      const locId = selectedLocationId || "";
      fetch(
        `/api/instructors/match?name=${encodeURIComponent(name)}&locationId=${encodeURIComponent(locId)}`
      )
        .then((res) => res.json())
        .then((data: MatchResult[]) => {
          setMatchedInstructors(data);
          setMatchDismissed(false);
        })
        .catch(() => {});
    },
    [locationName, selectedLocationId]
  );

  useEffect(() => {
    if (matchDebounceRef.current) {
      clearTimeout(matchDebounceRef.current);
    }
    matchDebounceRef.current = setTimeout(() => {
      checkForMatches(instructorName);
    }, 400);
    return () => {
      if (matchDebounceRef.current) {
        clearTimeout(matchDebounceRef.current);
      }
    };
  }, [instructorName, checkForMatches]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (locationRef.current && !locationRef.current.contains(e.target as Node)) {
        setShowLocationSuggestions(false);
      }
      if (instructorRef.current && !instructorRef.current.contains(e.target as Node)) {
        setShowInstructorSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredLocations = allLocations.filter(
    (l) =>
      locationName.length > 0 &&
      l.name.toLowerCase().includes(locationName.toLowerCase()) &&
      l.name.toLowerCase() !== locationName.toLowerCase()
  );

  const filteredInstructors = locationInstructors.filter(
    (i) =>
      instructorName.length > 0 &&
      i.name.toLowerCase().includes(instructorName.toLowerCase()) &&
      i.name.toLowerCase() !== instructorName.toLowerCase()
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!locationName.trim()) {
      setError("Location is required");
      return;
    }
    if (!instructorName.trim()) {
      setError("Instructor name is required");
      return;
    }
    if (!reviewText.trim()) {
      setError("Review text is required");
      return;
    }

    setSubmitting(true);

    const payload: Record<string, unknown> = {
      locationName: locationName.trim(),
      rating,
      classType,
      isHeated,
      heatRating: isHeated ? heatRating : null,
      tooHotReason:
        isHeated && heatRating >= TOO_HOT_THRESHOLD ? tooHotReason : null,
      reviewText: reviewText.trim(),
    };

    payload.instructorName = instructorName.trim();

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }

    const review = await res.json();
    router.push(`/instructor/${review.instructor.id}`);
  };

  if (!session) {
    return (
      <div className="max-w-sm mx-auto pt-24 text-center space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Add a Review</h1>
        <p className="text-sm text-muted">
          You need to be logged in to add a review.
        </p>
        <Link
          href="/login"
          className="bg-accent text-accent-fg px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-accent-hover transition-colors inline-block"
        >
          Log in
        </Link>
      </div>
    );
  }

  const inputClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted";
  const selectClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all";

  const showMatchPanel =
    matchedInstructors.length > 0 && !matchDismissed;

  return (
    <div className="max-w-md mx-auto pt-12">
      <h1 className="text-2xl font-bold tracking-tight text-center mb-8">
        Add a Review
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="text-badge-red-text text-sm bg-badge-red-bg px-3 py-2.5 rounded-lg">
            {error}
          </p>
        )}

        {/* Location */}
        <div ref={locationRef} className="relative">
          <label className="block text-sm font-medium mb-2">
            Studio Location
          </label>
          <input
            type="text"
            value={locationName}
            onChange={(e) => {
              setLocationName(e.target.value);
              setShowLocationSuggestions(true);
            }}
            onFocus={() => setShowLocationSuggestions(true)}
            required
            className={inputClass}
            placeholder="e.g. South Loop, Lincoln Park"
            autoComplete="off"
          />
          {showLocationSuggestions && filteredLocations.length > 0 && (
            <ul className="absolute z-10 w-full mt-1 border border-card-border bg-surface rounded-lg shadow-lg max-h-40 overflow-auto">
              {filteredLocations.map((l) => (
                <li
                  key={l.id}
                  onClick={() => {
                    setLocationName(l.name);
                    setShowLocationSuggestions(false);
                  }}
                  className="px-3.5 py-2.5 hover:bg-accent-light cursor-pointer text-sm transition-colors"
                >
                  {l.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Instructor Name */}
        <div ref={instructorRef} className="relative">
          <label className="block text-sm font-medium mb-2">
            Instructor Name
          </label>
          <input
            type="text"
            value={instructorName}
            onChange={(e) => {
              setInstructorName(e.target.value);
              setShowInstructorSuggestions(true);
              setMatchDismissed(false);
            }}
            onFocus={() => setShowInstructorSuggestions(true)}
            required
            className={inputClass}
            autoComplete="off"
          />
          {showInstructorSuggestions && filteredInstructors.length > 0 && (
            <ul className="absolute z-10 w-full mt-1 border border-card-border bg-surface rounded-lg shadow-lg max-h-40 overflow-auto">
              {filteredInstructors.map((i) => (
                <li
                  key={i.id}
                  onClick={() => {
                    setInstructorName(i.name);
                    setShowInstructorSuggestions(false);
                  }}
                  className="px-3.5 py-2.5 hover:bg-accent-light cursor-pointer text-sm transition-colors"
                >
                  {i.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Instructor Match Panel */}
        {showMatchPanel && (
          <InstructorMatchPanel
            matches={matchedInstructors}
            onSelect={(id) => router.push(`/instructor/${id}?location=${encodeURIComponent(locationName)}`)}
            onDismiss={() => setMatchDismissed(true)}
          />
        )}

        {/* Class Type */}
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

        {/* Is it heated? */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Is it heated?
          </label>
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

        {/* Heat Rating Slider */}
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

        {/* Star Rating */}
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

        {/* Review Text */}
        <div>
          <label className="block text-sm font-medium mb-2">Review</label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            required
            rows={4}
            className={inputClass}
            placeholder="Share your experience..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-accent hover:bg-accent-hover text-accent-fg py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </div>
  );
}
