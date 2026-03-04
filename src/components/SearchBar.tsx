"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface InstructorResult {
  id: string;
  name: string;
  locations: string[];
  avgRating: number;
  reviewCount: number;
}

interface LocationResult {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  instructorCount: number;
}

export default function SearchBar({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [instructors, setInstructors] = useState<InstructorResult[]>([]);
  const [locations, setLocations] = useState<LocationResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setInstructors([]);
      setLocations([]);
      setShowDropdown(false);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const [instRes, locRes] = await Promise.all([
          fetch(`/api/instructors?q=${encodeURIComponent(query.trim())}`),
          fetch(`/api/locations?q=${encodeURIComponent(query.trim())}`),
        ]);
        const instData = await instRes.json();
        const locData = await locRes.json();
        setInstructors(instData.slice(0, 5));
        setLocations(locData.slice(0, 5));
        setShowDropdown(true);
        setActiveIndex(-1);
      } catch {
        // ignore fetch errors
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const allItems = [
    ...locations.map((l) => ({ type: "location" as const, ...l })),
    ...instructors.map((i) => ({ type: "instructor" as const, ...i })),
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < allItems.length) {
      navigateTo(allItems[activeIndex]);
    } else {
      setShowDropdown(false);
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const navigateTo = (item: (typeof allItems)[number]) => {
    setShowDropdown(false);
    if (item.type === "location") {
      router.push(`/location/${item.id}`);
    } else {
      router.push(`/instructor/${item.id}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || allItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < allItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : allItems.length - 1));
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  const hasResults = instructors.length > 0 || locations.length > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <form onSubmit={handleSubmit} className="flex gap-3 w-full">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (hasResults && query.trim().length >= 2) setShowDropdown(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search instructors or locations..."
          className="flex-1 border border-input-border bg-surface rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted"
        />
        <button
          type="submit"
          className="bg-accent text-accent-fg px-5 py-2.5 rounded-full text-sm font-medium hover:bg-accent-hover transition-colors"
        >
          Search
        </button>
      </form>

      {showDropdown && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-input-border rounded-2xl shadow-lg overflow-hidden z-50">
          {loading && !hasResults ? (
            <div className="px-4 py-3 text-sm text-muted">Searching...</div>
          ) : !hasResults ? (
            <div className="px-4 py-3 text-sm text-muted">No results found</div>
          ) : (
            <div>
              {locations.length > 0 && (
                <div>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-medium text-muted uppercase tracking-widest">
                    Locations
                  </div>
                  {locations.map((loc, i) => {
                    const idx = i;
                    return (
                      <div
                        key={loc.id}
                        onMouseDown={() => navigateTo({ type: "location", ...loc })}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`px-4 py-2.5 flex gap-3 transition-colors cursor-pointer ${
                          activeIndex === idx ? "bg-accent/10" : "hover:bg-accent/5"
                        }`}
                      >
                        <span className="text-accent text-base mt-0.5 shrink-0">&#9679;</span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{loc.name}</div>
                          {(loc.city || loc.state) && (
                            <div className="text-xs text-muted truncate">
                              {[loc.city, loc.state].filter(Boolean).join(", ")}
                              {loc.instructorCount > 0 && ` \u00B7 ${loc.instructorCount} instructor${loc.instructorCount !== 1 ? "s" : ""}`}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {instructors.length > 0 && (
                <div>
                  {locations.length > 0 && <div className="border-t border-input-border" />}
                  <div className="px-4 pt-3 pb-1 text-[10px] font-medium text-muted uppercase tracking-widest">
                    Instructors
                  </div>
                  {instructors.map((inst, i) => {
                    const idx = locations.length + i;
                    return (
                      <div
                        key={inst.id}
                        onMouseDown={() => navigateTo({ type: "instructor", ...inst })}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`px-4 py-2.5 flex gap-3 transition-colors cursor-pointer ${
                          activeIndex === idx ? "bg-accent/10" : "hover:bg-accent/5"
                        }`}
                      >
                        <span className="text-accent text-base mt-0.5 shrink-0">&#9733;</span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{inst.name}</div>
                          <div className="text-xs text-muted truncate">
                            {inst.locations.join(", ")}
                            {inst.reviewCount > 0 && ` \u00B7 ${inst.avgRating} avg \u00B7 ${inst.reviewCount} review${inst.reviewCount !== 1 ? "s" : ""}`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="border-t border-input-border">
                <button
                  onMouseDown={() => {
                    setShowDropdown(false);
                    router.push(`/search?q=${encodeURIComponent(query)}`);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-accent hover:bg-accent/5 transition-colors cursor-pointer"
                >
                  See all results for &ldquo;{query}&rdquo;
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
