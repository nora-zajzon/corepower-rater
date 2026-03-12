"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import SearchBar from "@/components/SearchBar";
import InstructorCard from "@/components/InstructorCard";
import LocationCard from "@/components/LocationCard";

interface Instructor {
  id: string;
  name: string;
  locations: string[];
  avgRating: number;
  reviewCount: number;
}

interface Location {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  instructorCount: number;
  locationReviewCount: number;
  avgParking: number | null;
  avgCleanliness: number | null;
}

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      const [instructorRes, locationRes] = await Promise.all([
        fetch(`/api/instructors?q=${encodeURIComponent(query)}`),
        fetch(`/api/locations?q=${encodeURIComponent(query)}`),
      ]);
      const instructorData = await instructorRes.json();
      const locationData = await locationRes.json();
      setInstructors(instructorData);
      setLocations(locationData);
      setLoading(false);
    };
    fetchResults();
  }, [query]);

  const hasResults = instructors.length > 0 || locations.length > 0;

  return (
    <div className="space-y-8">
      <SearchBar initialQuery={query} />

      {loading ? (
        <p className="text-sm text-muted">Searching...</p>
      ) : hasResults ? (
        <div className="space-y-10">
          {locations.length > 0 && (
            <section>
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest mb-4">
                Locations ({locations.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {locations.map((loc) => (
                  <LocationCard key={loc.id} {...loc} />
                ))}
              </div>
            </section>
          )}
          {instructors.length > 0 && (
            <section>
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest mb-4">
                Instructors ({instructors.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {instructors.map((inst) => (
                  <InstructorCard key={inst.id} {...inst} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted py-8 text-center">
          {query
            ? `No results for "${query}"`
            : "Search for instructors or locations above."}
        </p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight mb-8">Search</h1>
      <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
