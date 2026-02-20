"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import SearchBar from "@/components/SearchBar";
import InstructorCard from "@/components/InstructorCard";

interface Instructor {
  id: string;
  name: string;
  gym: string;
  avgRating: number;
  reviewCount: number;
}

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      const res = await fetch(`/api/instructors?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
      setLoading(false);
    };
    fetchResults();
  }, [query]);

  return (
    <div className="space-y-6">
      <SearchBar initialQuery={query} />

      {loading ? (
        <p className="text-muted">Searching...</p>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((inst) => (
            <InstructorCard key={inst.id} {...inst} />
          ))}
        </div>
      ) : (
        <p className="text-muted">
          {query ? `No results for "${query}"` : "Search for instructors above."}
        </p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Search Instructors</h1>
      <Suspense fallback={<p className="text-muted">Loading...</p>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
